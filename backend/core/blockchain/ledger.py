"""
Sentinel X - Forensic Blockchain Ledger
Provides a simplified local blockchain for immutable evidence logging.
"""
import hashlib
import json
import time
import os
from typing import List, Dict, Any, Optional

LEDGER_FILE = "secure_ledger.json"

class Blockchain:
    def __init__(self):
        self.chain: List[Dict[str, Any]] = []
        self.pending_transactions: List[Dict[str, Any]] = []
        
        # Load existing chain or create genesis block
        if os.path.exists(LEDGER_FILE):
            self.load_chain()
        else:
            self.new_block(previous_hash="1", proof=100)

    def new_block(self, proof: int, previous_hash: Optional[str] = None) -> Dict[str, Any]:
        """
        Create a new Block in the Blockchain
        :param proof: The proof given by the Proof of Work algorithm
        :param previous_hash: Hash of previous Block
        :return: New Block
        """
        block = {
            'index': len(self.chain) + 1,
            'timestamp': time.time(),
            'transactions': self.pending_transactions,
            'proof': proof,
            'previous_hash': previous_hash or self.hash(self.chain[-1]),
        }

        # Reset the current list of transactions
        self.pending_transactions = []
        self.chain.append(block)
        
        # Persist immediately
        self.save_chain()
        return block

    def new_transaction(self, sender: str, recipient: str, evidence_hash: str, metadata: Dict) -> int:
        """
        Creates a new transaction to go into the next mined Block
        :param sender: Address of the Sender
        :param recipient: Address of the Recipient
        :param evidence_hash: The SHA-256 hash of the evidence file
        :param metadata: Any additional metadata
        :return: The index of the Block that will hold this transaction
        """
        self.pending_transactions.append({
            'sender': sender,
            'recipient': recipient,
            'evidence_hash': evidence_hash,
            'metadata': metadata,
            'timestamp': time.time()
        })
        return self.last_block['index'] + 1

    def record_evidence(self, evidence_id: str, file_hash: str, user_id: str = "System"):
        """
        High-level wrapper to record evidence.
        In a real blockchain, we'd mine. Here we auto-mine per transaction for simplicity.
        """
        self.new_transaction(
            sender=user_id,
            recipient="Archive",
            evidence_hash=file_hash,
            metadata={"evidence_id": evidence_id}
        )
        # Auto-mine for immediate confirmation
        last_proof = self.last_block['proof']
        proof = self.proof_of_work(last_proof)
        self.new_block(proof)
        return True

    @property
    def last_block(self) -> Dict[str, Any]:
        return self.chain[-1]

    @staticmethod
    def hash(block: Dict[str, Any]) -> str:
        """
        Creates a SHA-256 hash of a Block
        :param block: Block
        """
        # We must make sure that the Dictionary is Ordered, or we'll have inconsistent hashes
        block_string = json.dumps(block, sort_keys=True).encode()
        return hashlib.sha256(block_string).hexdigest()

    def proof_of_work(self, last_proof: int) -> int:
        """
        Simple Proof of Work Algorithm:
         - Find a number p' such that hash(pp') contains leading 4 zeroes
         - p is the previous proof, and p' is the new proof
        """
        proof = 0
        while self.valid_proof(last_proof, proof) is False:
            proof += 1
        return proof

    @staticmethod
    def valid_proof(last_proof: int, proof: int) -> bool:
        """
        Validates the Proof
        :param last_proof: Previous Proof
        :param proof: Current Proof
        :return: True if correct, False if not.
        """
        guess = f'{last_proof}{proof}'.encode()
        guess_hash = hashlib.sha256(guess).hexdigest()
        return guess_hash[:4] == "0000"

    def save_chain(self):
        try:
            with open(LEDGER_FILE, 'w') as f:
                json.dump(self.chain, f, indent=4)
        except Exception as e:
            print(f"Error saving ledger: {e}")

    def load_chain(self):
        try:
            with open(LEDGER_FILE, 'r') as f:
                self.chain = json.load(f)
        except Exception:
            # Fallback to genesis
            self.chain = []
            self.new_block(previous_hash="1", proof=100)

# Global Instance
blockchain_ledger = Blockchain()
