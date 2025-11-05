# Transaction Verification Guide

## How to Verify Transactions on Constellation Network

After a contract is created and anchored, you can verify the transaction on the Constellation Network block explorer.

### Block Explorer URLs

**IntegrationNet (Testnet):**
- https://integrationnet.dagexplorer.io

**Mainnet:**
- https://dagexplorer.io

### Verification Steps

1. **Get Transaction Hash**
   - After creating a contract, you'll receive a transaction hash
   - The hash is displayed in the success modal
   - A block explorer link is also provided for direct access

2. **View Transaction on Block Explorer**
   - Click the block explorer link in the success modal, OR
   - Go to the block explorer URL above
   - Paste the transaction hash in the search box
   - Click "Search" or press Enter

3. **What to Look For**
   - **Transaction Status**: Should show as "Confirmed" or "Pending"
   - **Transaction Hash**: Matches the hash you received
   - **From Address**: Should match the wallet address that created the contract
   - **To Address**: Should match the partner address (Party B)
   - **Data Field**: Should contain the contract hash (SHA-256 hash of contract data)

4. **Verify Contract Hash**
   - The transaction data field contains the contract hash
   - This hash is the SHA-256 hash of:
     - Contract metadata (title, parties, dates, deliverables, payment terms)
     - PDF file hash
   - You can verify this matches the hash stored in your database

### Example Transaction Hash Format

- IntegrationNet: Usually starts with letters/numbers (64 character hex string)
- Mainnet: Usually starts with letters/numbers (64 character hex string)

### API Verification

You can also verify transactions programmatically:

```typescript
// GET /api/contracts/:contractId/verify
// Returns transaction timeline and verification status
```

### Troubleshooting

**Transaction not found:**
- Wait a few seconds - transactions may take time to propagate
- Check if you're on the correct network (IntegrationNet vs Mainnet)
- Verify the transaction hash is correct

**Transaction shows as pending:**
- Normal for new transactions
- Constellation Network typically confirms within a few minutes
- Check back later

**Transaction failed:**
- Check network connectivity
- Verify wallet has sufficient balance for fees
- Check transaction format and signatures

