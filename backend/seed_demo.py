"""
seed_demo.py — Drop and recreate the database, then seed it with a demo user
and the same 10 transactions used in the frontend wireframe.

Run from backend/:
    python seed_demo.py
"""
import os, sys
from pathlib import Path
from datetime import datetime, timezone, timedelta

sys.path.insert(0, str(Path(__file__).parent))
os.environ.setdefault('FLASK_CONFIG', 'development')

from app import create_app, db
from app.models.user import User
from app.models.transaction import Transaction

app = create_app('development')

DEMO_TRANSACTIONS = [
    dict(description='Salary Deposit',                amount=5000,  transaction_type='INCOME',         category='Salary',      days_ago=0),
    dict(description='Freelance Project',             amount=2450,  transaction_type='INCOME',         category='Freelance',   days_ago=1),
    dict(description='Dividend Income',               amount=1000,  transaction_type='INCOME',         category='Dividends',   days_ago=1),
    dict(description='Rent Payment',                  amount=2000,  transaction_type='EXPENSE',        category='Rent',        days_ago=2),
    dict(description='Grocery Shopping – Whole Foods',amount=650,   transaction_type='EXPENSE',        category='Groceries',   days_ago=2),
    dict(description='Utilities Bill',                amount=280,   transaction_type='EXPENSE',        category='Utilities',   days_ago=3),
    dict(description='Transportation',                amount=450,   transaction_type='EXPENSE',        category='Transport',   days_ago=3),
    dict(description='Miscellaneous Expenses',        amount=850,   transaction_type='EXPENSE',        category='Other',       days_ago=3),
    dict(description='Stock Purchase – AAPL',         amount=1500,  transaction_type='ASSET_PURCHASE', category='Investment',  days_ago=4),
    dict(description='Loan Advance',                  amount=500,   transaction_type='LIABILITY_INC',  category='Financing',   days_ago=4),
]

with app.app_context():
    # Wipe and recreate schema
    db.drop_all()
    db.create_all()
    print('✓ Database schema created')

    # Demo user — credentials shown at login screen
    user = User(username='demo', email='demo@loft.app')
    user.set_password('demo1234')
    db.session.add(user)
    db.session.flush()   # get user.id before committing

    now = datetime.now(timezone.utc)
    for t in DEMO_TRANSACTIONS:
        txn = Transaction(
            amount=t['amount'],
            description=t['description'],
            category=t['category'],
            transaction_type=t['transaction_type'],
            user_id=user.id,
            date=now - timedelta(days=t['days_ago']),
        )
        db.session.add(txn)

    db.session.commit()
    print(f'✓ Demo user created  →  username: demo  |  password: demo1234')
    print(f'✓ {len(DEMO_TRANSACTIONS)} demo transactions seeded')
    print()
    print('Start the API server:')
    print('  cd backend && python wsgi.py')
