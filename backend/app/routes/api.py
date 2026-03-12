"""
LOFT /api/v1 — REST API for the React SPA.
Auth: Bearer tokens (HS256 JWT via PyJWT).
"""
from functools import wraps
import jwt
from flask import Blueprint, jsonify, request, current_app, g
from datetime import datetime, timezone
from app import db
from app.models.user import User
from app.models.transaction import Transaction, VALID_TYPES

api_bp = Blueprint('api', __name__)

# ── JWT helpers ───────────────────────────────────────────────────────────────

def _make_token(user_id):
    return jwt.encode({'sub': str(user_id)}, current_app.config['JWT_SECRET_KEY'], algorithm='HS256')

def _require_auth(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        auth = request.headers.get('Authorization', '')
        if not auth.startswith('Bearer '):
            return jsonify({'error': 'Authorization required'}), 401
        token = auth[7:]
        try:
            payload = jwt.decode(token, current_app.config['JWT_SECRET_KEY'], algorithms=['HS256'])
            g.user_id = int(payload['sub'])
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token has expired'}), 401
        except jwt.InvalidTokenError as e:
            return jsonify({'error': f'Invalid token: {e}'}), 401
        return f(*args, **kwargs)
    return wrapper

# ── Health ────────────────────────────────────────────────────────────────────

@api_bp.route('/', methods=['GET'])
def index():
    return jsonify({'status': 'LOFT API is running', 'version': 'v1'})

# ── Auth ──────────────────────────────────────────────────────────────────────

@api_bp.route('/auth/register', methods=['POST'])
def register():
    data = request.get_json(silent=True) or {}
    username = (data.get('username') or '').strip()
    email    = (data.get('email')    or '').strip()
    password = (data.get('password') or '').strip()
    if not username or not email or not password:
        return jsonify({'error': 'username, email, and password are required'}), 400
    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'Username already taken'}), 409
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email already registered'}), 409
    user = User(username=username, email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    return jsonify({'token': _make_token(user.id), 'user': {'id': user.id, 'username': user.username, 'email': user.email}}), 201

@api_bp.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json(silent=True) or {}
    username = (data.get('username') or '').strip()
    password = (data.get('password') or '').strip()
    if not username or not password:
        return jsonify({'error': 'username and password are required'}), 400
    user = User.query.filter_by(username=username).first()
    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid username or password'}), 401
    user.last_login = datetime.now(timezone.utc)
    db.session.commit()
    return jsonify({'token': _make_token(user.id), 'user': {'id': user.id, 'username': user.username, 'email': user.email}})

@api_bp.route('/auth/me', methods=['GET'])
@_require_auth
def me():
    user = User.query.get_or_404(g.user_id)
    return jsonify({'id': user.id, 'username': user.username, 'email': user.email})

# ── Transactions ──────────────────────────────────────────────────────────────

@api_bp.route('/transactions', methods=['GET'])
@_require_auth
def get_transactions():
    txns = Transaction.query.filter_by(user_id=g.user_id).order_by(Transaction.date.desc()).all()
    return jsonify([t.to_dict() for t in txns])

@api_bp.route('/transactions', methods=['POST'])
@_require_auth
def create_transaction():
    data = request.get_json(silent=True) or {}
    description      = (data.get('description') or '').strip()
    amount_raw       = data.get('amount')
    transaction_type = (data.get('type') or '').upper()
    category         = (data.get('category') or transaction_type.title()).strip()
    if not description:
        return jsonify({'error': 'description is required'}), 400
    try:
        amount = float(amount_raw)
        if amount <= 0:
            raise ValueError
    except (TypeError, ValueError):
        return jsonify({'error': 'amount must be a positive number'}), 400
    if transaction_type not in VALID_TYPES:
        return jsonify({'error': f'type must be one of {list(VALID_TYPES)}'}), 400
    txn = Transaction(amount=amount, description=description, category=category,
                      transaction_type=transaction_type, user_id=g.user_id,
                      date=datetime.now(timezone.utc))
    db.session.add(txn)
    db.session.commit()
    return jsonify(txn.to_dict()), 201

@api_bp.route('/transactions/<int:txn_id>', methods=['DELETE'])
@_require_auth
def delete_transaction(txn_id):
    txn = Transaction.query.filter_by(id=txn_id, user_id=g.user_id).first_or_404()
    db.session.delete(txn)
    db.session.commit()
    return jsonify({'deleted': str(txn_id)})

@api_bp.route('/transactions/<int:txn_id>', methods=['PUT'])
@_require_auth
def update_transaction(txn_id):
    txn = Transaction.query.filter_by(id=txn_id, user_id=g.user_id).first_or_404()
    data = request.get_json(silent=True) or {}
    if 'description' in data: txn.description = data['description'].strip()
    if 'amount' in data:      txn.amount = float(data['amount'])
    if 'type' in data and data['type'].upper() in VALID_TYPES:
        txn.transaction_type = data['type'].upper()
    if 'category' in data:    txn.category = data['category'].strip()
    db.session.commit()
    return jsonify(txn.to_dict())

# ── Financial Statements ──────────────────────────────────────────────────────

@api_bp.route('/statements', methods=['GET'])
@_require_auth
def get_statements():
    txns = Transaction.query.filter_by(user_id=g.user_id).all()
    cash = equipment = investments = loans = credit_cards = equity = 0.0
    revenue = expenses = operating = investing = financing = 0.0
    for t in txns:
        a, tt = t.amount, t.transaction_type
        if   tt == 'INCOME':         cash += a; equity += a; revenue += a;  operating += a
        elif tt == 'EXPENSE':        cash -= a; equity -= a; expenses += a; operating -= a
        elif tt == 'ASSET_PURCHASE': cash -= a; equipment += a; investing -= a
        elif tt == 'LIABILITY_INC':  cash += a; loans += a;    financing += a
    at = cash + equipment + investments
    lt = loans + credit_cards
    return jsonify({
        'balance_sheet':    {'assets': {'cash': cash, 'equipment': equipment, 'investments': investments, 'total': at},
                             'liabilities': {'loans': loans, 'credit_cards': credit_cards, 'total': lt},
                             'equity': equity, 'net_worth': at - lt},
        'income_statement': {'revenue': revenue, 'expenses': expenses, 'net_income': revenue - expenses},
        'cash_flow':        {'operating': operating, 'investing': investing, 'financing': financing,
                             'net_cash_flow': operating + investing + financing},
    })
