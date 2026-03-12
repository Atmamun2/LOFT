from datetime import datetime
from app import db

VALID_TYPES = ('INCOME', 'EXPENSE', 'ASSET_PURCHASE', 'LIABILITY_INC')

class Transaction(db.Model):
    __tablename__ = 'transactions'

    id = db.Column(db.Integer, primary_key=True)
    amount = db.Column(db.Float, nullable=False)
    description = db.Column(db.String(200))
    category = db.Column(db.String(50), nullable=False)
    transaction_type = db.Column(db.String(20), nullable=False, default='INCOME')
    date = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Foreign Keys
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)

    def to_dict(self):
        return {
            'id': str(self.id),
            'amount': self.amount,
            'description': self.description,
            'category': self.category,
            'type': self.transaction_type,
            'timestamp': self.date.isoformat() + 'Z',
            'created_at': self.created_at.isoformat(),
        }

    def __repr__(self):
        return f'<Transaction {self.id}: {self.transaction_type} - ${self.amount}>'
