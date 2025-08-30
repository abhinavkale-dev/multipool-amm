# AMM Anchor - Multi-Pool Automated Market Maker

A Solana-based Automated Market Maker (AMM) built with Anchor framework that supports multiple liquidity pools with customizable fee structures.

## 🚀 Features

- **Multi-Pool Support**: Create multiple independent liquidity pools
- **Customizable Fees**: Each pool can have different fee structures (basis points)
- **Standard AMM Operations**: Deposit, withdraw, swap, and pool management
- **Pool Registry**: Track and manage multiple pools efficiently
- **Admin Controls**: Lock/unlock pools for maintenance
- **Comprehensive Testing**: Full test coverage for all functionality

## 📋 Pool Operations

### Core Functions
- `initialize` - Create a new liquidity pool with custom fee
- `deposit` - Add liquidity to earn LP tokens
- `withdraw` - Remove liquidity by burning LP tokens
- `swap` - Exchange tokens with automatic price discovery
- `lock/unlock` - Admin controls for pool management

### Multi-Pool Features
- `initialize_registry` - Set up pool registry system
- `register_pool` - Register pools in the global registry
- Independent fee structures per pool
- Isolated liquidity and pricing per pool

## 🛠️ Setup

### Prerequisites
- Node.js 16+
- Rust 1.70+
- Solana CLI 1.16+
- Anchor CLI 0.28+

### Installation

```bash
# Clone the repository
git clone https://github.com/abhinavkale-dev/multipool-amm.git
cd anchor-amm

# Install dependencies
npm install

# Build the program
anchor build

# Run tests
anchor test
```

## 🧪 Testing

The project includes comprehensive tests demonstrating multi-pool functionality:

```bash
# Run all tests
anchor test

# Test output shows:
# - Single pool operations (amm-anchor.ts)
# - Multi-pool with different fees (multi-pool.ts)
```

### Test Results
```
AMM Tests
✔ Initialize pool
✔ Deposit liquidity  
✔ Swap X for Y
✔ Swap Y for X
✔ Lock and unlock pool
✔ Withdraw liquidity

AMM Multi-Pool Tests  
✔ Initialize Pool 1 (3% fee)
✔ Initialize Pool 2 (1% fee)
✔ Deposit liquidity in Pool 1
✔ Deposit liquidity in Pool 2
✔ Swap comparison (Pool 2 gives better rates due to lower fees)
✔ Verify different fees are stored correctly
```

## 💡 Multi-Pool Example

```typescript
// Pool 1: High fee (3%)
const fee1 = 300; // 300 basis points = 3%
await program.methods
  .initialize(seed1, fee1, admin.publicKey)
  .accounts({...})
  .rpc();

// Pool 2: Low fee (1%) 
const fee2 = 100; // 100 basis points = 1%
await program.methods
  .initialize(seed2, fee2, admin.publicKey)
  .accounts({...})
  .rpc();

// Same swap amount, different returns due to fees
// Pool 2 will give more tokens due to lower fees
```

## 📊 Fee Structure

- Fees are specified in **basis points** (1 basis point = 0.01%)
- Examples:
  - `100` = 1% fee
  - `300` = 3% fee  
  - `50` = 0.5% fee
- Each pool maintains independent fee settings
- Fees are applied during swap operations

## 🏗️ Architecture

### Program Structure
```
programs/amm-anchor/src/
├── lib.rs              # Main program entry
├── instructions/       # All instruction handlers
│   ├── initialize_pool.rs
│   ├── deposit_asset.rs
│   ├── withdraw_asset.rs
│   ├── swap.rs
│   ├── update.rs
│   └── registry.rs     # Multi-pool registry
├── state/             # Account structures
│   ├── mod.rs         # Pool config
│   └── registry.rs    # Registry & pool info
├── constants.rs       # Program constants
└── error.rs          # Custom errors
```

### Key Accounts
- **Config**: Pool configuration and settings
- **PoolRegistry**: Global registry of all pools
- **PoolInfo**: Individual pool metadata
- **Vaults**: Token storage for each pool
- **LP Mint**: Liquidity provider tokens

## 🔧 Configuration

### Pool Configuration
Each pool stores:
- Unique seed for PDA derivation
- Token pair (mint_x, mint_y)
- Fee structure (basis points)
- Authority (admin) public key
- Lock status for maintenance
- Registration status

### Registry System
- Tracks all created pools
- Prevents duplicate token pairs
- Maintains pool count and metadata
- Enables pool discovery and management

## 📈 Usage Examples

### Creating a Pool
```typescript
const seed = new BN(randomBytes(8));
const fee = 300; // 3% fee

await program.methods
  .initialize(seed, fee, admin.publicKey)
  .accountsStrict({
    admin: admin.publicKey,
    mintX: tokenA,
    mintY: tokenB,
    config: poolConfig,
    // ... other accounts
  })
  .signers([admin])
  .rpc();
```

### Adding Liquidity
```typescript
const depositAmount = new BN(100 * 10 ** 6); // 100 tokens
const maxX = new BN(50 * 10 ** 6);
const maxY = new BN(50 * 10 ** 6);

await program.methods
  .deposit(depositAmount, maxX, maxY)
  .accountsStrict({
    user: user.publicKey,
    config: poolConfig,
    // ... other accounts
  })
  .signers([user])
  .rpc();
```

### Swapping Tokens
```typescript
const swapAmount = new BN(10 * 10 ** 6); // 10 tokens
const minOut = new BN(1); // Minimum output

await program.methods
  .swap(true, swapAmount, minOut) // true = X for Y
  .accountsStrict({
    user: user.publicKey,
    config: poolConfig,
    // ... other accounts  
  })
  .signers([user])
  .rpc();
```

## 🔒 Security Features

- **Authority Checks**: Only pool admin can lock/unlock
- **Slippage Protection**: Minimum output amounts for swaps
- **Maximum Input Limits**: Prevent excessive deposits
- **Pool Locking**: Emergency stop functionality
- **PDA Security**: All accounts use program-derived addresses

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🔗 Links

- [Anchor Framework](https://anchor-lang.com/)
- [Solana Documentation](https://docs.solana.com/)
- [SPL Token Program](https://spl.solana.com/token)