from core.blockchain.ledger import blockchain_ledger
import time

print("Blockchain Integrity Test")
print("="*30)

# 1. Add Test Transaction
print(" Adding test transaction...")
blockchain_ledger.record_evidence("EV-TEST-001", "a1b2c3d4e5", "TestUser")

# 2. Add another
print(" Adding second transaction...")
blockchain_ledger.record_evidence("EV-TEST-002", "f6e5d4c3b2", "TestUser")

# 3. Print Chain
print(f"\n Current Chain Length: {len(blockchain_ledger.chain)}")
last_block = blockchain_ledger.chain[-1]
print(f" Last Block Index: {last_block['index']}")
print(f" Last Block Hash: {blockchain_ledger.hash(last_block)}")
print(f" Transactions in Last Block: {len(last_block['transactions'])}")

# 4. Verify Integrity
print("\n Verifying Chain Integrity...")
previous_block = blockchain_ledger.chain[0]
valid = True
for i in range(1, len(blockchain_ledger.chain)):
    block = blockchain_ledger.chain[i]
    if block['previous_hash'] != blockchain_ledger.hash(previous_block):
        valid = False
        print(f"❌ Invalid Link at Block {i}")
    previous_block = block

if valid:
    print("✓ Blockchain Integrity Verified")
else:
    print("❌ Blockchain Corrupted")
