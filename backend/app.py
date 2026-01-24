from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from models import db, User, Sale
import datetime

app = Flask(__name__)

# Configure CORS properly - allow both localhost and 127.0.0.1 for development
CORS(app, 
     resources={r"/api/*": {
         "origins": ["http://localhost:3000", "http://127.0.0.1:3000"],
         "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
         "allow_headers": ["Content-Type", "Authorization"]
     }},
     supports_credentials=True)

# Database configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///pocketprofit.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)
bcrypt = Bcrypt(app)

# Home route
@app.route('/')
def home():
    return jsonify({
        "message": "PocketProfit API",
        "status": "active",
        "endpoints": {
            "register": "POST /api/register",
            "login": "POST /api/login",
            "users": "GET /api/users"
        }
    })

# Register new user
@app.route('/api/register', methods=['POST', 'OPTIONS'])
def register():
    if request.method == 'OPTIONS':
        return '', 200  # Handle preflight requests
    
    try:
        data = request.get_json()
        print("Registration data received:", data)  # Debug
        
        # Check if user exists
        existing_user = User.query.filter_by(email=data['email']).first()
        if existing_user:
            return jsonify({"error": "Email already registered"}), 400
        
        # Hash password
        hashed_password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
        
        # Create new user
        new_user = User(
            name=data['name'],
            email=data['email'],
            password=hashed_password,
            business_type=data.get('business_type', 'street_vendor')
        )
        
        db.session.add(new_user)
        db.session.commit()
        
        return jsonify({
            "message": "User created successfully",
            "user": {
                "id": new_user.id,
                "name": new_user.name,
                "email": new_user.email,
                "business_type": new_user.business_type
            }
        }), 201
        
    except Exception as e:
        print("Registration error:", str(e))  # Debug
        return jsonify({"error": str(e)}), 400

# Login user
@app.route('/api/login', methods=['POST', 'OPTIONS'])
def login():
    if request.method == 'OPTIONS':
        return '', 200  # Handle preflight requests
    
    try:
        data = request.get_json()
        print("Login attempt for:", data['email'])  # Debug
        
        # Find user
        user = User.query.filter_by(email=data['email']).first()
        
        if not user:
            return jsonify({"error": "Invalid email or password"}), 401
        
        # Check password
        if bcrypt.check_password_hash(user.password, data['password']):
            return jsonify({
                "message": "Login successful",
                "user": {
                    "id": user.id,
                    "name": user.name,
                    "email": user.email,
                    "business_type": user.business_type
                }
            }), 200
        else:
            return jsonify({"error": "Invalid email or password"}), 401
            
    except Exception as e:
        print("Login error:", str(e))  # Debug
        return jsonify({"error": str(e)}), 400

# Get all users (for testing)
@app.route('/api/users', methods=['GET'])
def get_users():
    users = User.query.all()
    return jsonify({
        "users": [{
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "business_type": user.business_type
        } for user in users]
    }), 200

# Create a new sale
@app.route('/api/sales', methods=['POST', 'OPTIONS'])
def create_sale():
    if request.method == 'OPTIONS':
        return '', 200
    
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['user_id', 'item_name', 'quantity', 'unit_price']
        for field in required_fields:
            if field not in data:
                return jsonify({"error": f"Missing required field: {field}"}), 400
        
        # Calculate total
        quantity = float(data['quantity'])
        unit_price = float(data['unit_price'])
        total = quantity * unit_price
        
        # Parse sale_date if provided, otherwise use today
        sale_date = datetime.datetime.utcnow().date()
        if 'sale_date' in data and data['sale_date']:
            try:
                sale_date = datetime.datetime.strptime(data['sale_date'], '%Y-%m-%d').date()
            except ValueError:
                return jsonify({"error": "Invalid date format. Use YYYY-MM-DD"}), 400
        
        # Create new sale
        new_sale = Sale(
            user_id=data['user_id'],
            item_name=data['item_name'],
            quantity=quantity,
            unit_price=unit_price,
            total=total,
            sale_date=sale_date
        )
        
        db.session.add(new_sale)
        db.session.commit()
        
        return jsonify({
            "message": "Sale recorded successfully",
            "sale": {
                "id": new_sale.id,
                "item_name": new_sale.item_name,
                "quantity": new_sale.quantity,
                "unit_price": new_sale.unit_price,
                "total": new_sale.total,
                "sale_date": new_sale.sale_date.strftime('%Y-%m-%d'),
                "created_at": new_sale.created_at.isoformat()
            }
        }), 201
        
    except Exception as e:
        print("Sale creation error:", str(e))
        db.session.rollback()
        return jsonify({"error": str(e)}), 400

# Get all sales for a user
@app.route('/api/sales', methods=['GET'])
def get_sales():
    try:
        user_id = request.args.get('user_id', type=int)
        
        if not user_id:
            return jsonify({"error": "user_id parameter is required"}), 400
        
        # Query sales for the user, ordered by most recent first
        sales = Sale.query.filter_by(user_id=user_id).order_by(Sale.created_at.desc()).all()
        
        return jsonify({
            "sales": [{
                "id": sale.id,
                "item_name": sale.item_name,
                "quantity": sale.quantity,
                "unit_price": sale.unit_price,
                "total": sale.total,
                "sale_date": sale.sale_date.strftime('%Y-%m-%d'),
                "created_at": sale.created_at.isoformat()
            } for sale in sales]
        }), 200
        
    except Exception as e:
        print("Get sales error:", str(e))
        return jsonify({"error": str(e)}), 400

# Initialize database
with app.app_context():
    db.create_all()
    print("Database tables created")

if __name__ == '__main__':
    app.run(debug=True, port=5000)