import * as anchor from "@coral-xyz/anchor";
import { BN } from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { AmmAnchor } from "../target/types/amm_anchor";
import { PublicKey, Keypair, SystemProgram } from "@solana/web3.js";
import { 
  ASSOCIATED_TOKEN_PROGRAM_ID as associatedTokenProgram, 
  TOKEN_PROGRAM_ID as tokenProgram, 
  createMint, 
  mintTo, 
  getAssociatedTokenAddress, 
  getOrCreateAssociatedTokenAccount 
} from "@solana/spl-token";
import { randomBytes } from "crypto";
import { assert } from "chai";

describe("AMM Multi-Pool Tests", () => {
  anchor.setProvider(anchor.AnchorProvider.env());
  const program = anchor.workspace.AmmAnchor as Program<AmmAnchor>;
  const connection = anchor.getProvider().connection;

  const admin = new Keypair();
  const user = new Keypair();
  
  const seed1 = new BN(randomBytes(8));
  const seed2 = new BN(randomBytes(8));
  const fee1 = 300;
  const fee2 = 100;
  const DECIMALS = 6;
  const config1 = PublicKey.findProgramAddressSync(
    [Buffer.from("config"), seed1.toArrayLike(Buffer, "le", 8)], 
    program.programId
  )[0];
  const mint_lp1 = PublicKey.findProgramAddressSync(
    [Buffer.from("lp"), config1.toBuffer()],
    program.programId
  )[0];

  const config2 = PublicKey.findProgramAddressSync(
    [Buffer.from("config"), seed2.toArrayLike(Buffer, "le", 8)], 
    program.programId
  )[0];
  const mint_lp2 = PublicKey.findProgramAddressSync(
    [Buffer.from("lp"), config2.toBuffer()],
    program.programId
  )[0];
  let mint_x1: PublicKey;
  let mint_y1: PublicKey;
  let vault_x1: PublicKey;
  let vault_y1: PublicKey;
  let user_x1: PublicKey;
  let user_y1: PublicKey;
  let user_lp1: PublicKey;

  let mint_x2: PublicKey;
  let mint_y2: PublicKey;
  let vault_x2: PublicKey;
  let vault_y2: PublicKey;
  let user_x2: PublicKey;
  let user_y2: PublicKey;
  let user_lp2: PublicKey;

  before("Setup", async () => {
    const adminAirdrop = await connection.requestAirdrop(admin.publicKey, 10 * anchor.web3.LAMPORTS_PER_SOL);
    const userAirdrop = await connection.requestAirdrop(user.publicKey, 10 * anchor.web3.LAMPORTS_PER_SOL);
    await connection.confirmTransaction(adminAirdrop);
    await connection.confirmTransaction(userAirdrop);

    mint_x1 = await createMint(connection, admin, admin.publicKey, admin.publicKey, DECIMALS);
    mint_y1 = await createMint(connection, admin, admin.publicKey, admin.publicKey, DECIMALS);
    mint_x2 = await createMint(connection, admin, admin.publicKey, admin.publicKey, DECIMALS);
    mint_y2 = await createMint(connection, admin, admin.publicKey, admin.publicKey, DECIMALS);

    vault_x1 = await getAssociatedTokenAddress(mint_x1, config1, true);
    vault_y1 = await getAssociatedTokenAddress(mint_y1, config1, true);
    vault_x2 = await getAssociatedTokenAddress(mint_x2, config2, true);
    vault_y2 = await getAssociatedTokenAddress(mint_y2, config2, true);

    user_x1 = (await getOrCreateAssociatedTokenAccount(connection, user, mint_x1, user.publicKey)).address;
    user_y1 = (await getOrCreateAssociatedTokenAccount(connection, user, mint_y1, user.publicKey)).address;
    user_x2 = (await getOrCreateAssociatedTokenAccount(connection, user, mint_x2, user.publicKey)).address;
    user_y2 = (await getOrCreateAssociatedTokenAccount(connection, user, mint_y2, user.publicKey)).address;

    await mintTo(connection, admin, mint_x1, user_x1, admin.publicKey, 1000 * 10 ** DECIMALS);
    await mintTo(connection, admin, mint_y1, user_y1, admin.publicKey, 1000 * 10 ** DECIMALS);
    await mintTo(connection, admin, mint_x2, user_x2, admin.publicKey, 1000 * 10 ** DECIMALS);
    await mintTo(connection, admin, mint_y2, user_y2, admin.publicKey, 1000 * 10 ** DECIMALS);
  });

  it("Initialize Pool 1 (3% fee)", async () => {
    const tx = await program.methods
      .initialize(seed1, fee1, admin.publicKey)
      .accountsStrict({
        admin: admin.publicKey,
        mintX: mint_x1,
        mintY: mint_y1,
        mintLp: mint_lp1,
        vaultX: vault_x1,
        vaultY: vault_y1,
        config: config1,
        tokenProgram,
        associatedTokenProgram,
        systemProgram: SystemProgram.programId,
      })
      .signers([admin])
      .rpc();

    const configAccount = await program.account.config.fetch(config1);
    assert.equal(configAccount.fee, fee1);
    console.log("Pool 1 initialized with fee:", configAccount.fee);
  });

  it("Initialize Pool 2 (1% fee)", async () => {
    const tx = await program.methods
      .initialize(seed2, fee2, admin.publicKey)
      .accountsStrict({
        admin: admin.publicKey,
        mintX: mint_x2,
        mintY: mint_y2,
        mintLp: mint_lp2,
        vaultX: vault_x2,
        vaultY: vault_y2,
        config: config2,
        tokenProgram,
        associatedTokenProgram,
        systemProgram: SystemProgram.programId,
      })
      .signers([admin])
      .rpc();

    const configAccount = await program.account.config.fetch(config2);
    assert.equal(configAccount.fee, fee2);
    console.log("Pool 2 initialized with fee:", configAccount.fee);
  });

  it("Deposit liquidity in Pool 1", async () => {
    user_lp1 = (await getOrCreateAssociatedTokenAccount(connection, user, mint_lp1, user.publicKey)).address;

    const depositAmount = new BN(100 * 10 ** DECIMALS);
    const maxX = new BN(50 * 10 ** DECIMALS);
    const maxY = new BN(50 * 10 ** DECIMALS);

    await program.methods
      .deposit(depositAmount, maxX, maxY)
      .accountsStrict({
        user: user.publicKey,
        mintX: mint_x1,
        mintY: mint_y1,
        config: config1,
        mintLp: mint_lp1,
        vaultX: vault_x1,
        vaultY: vault_y1,
        userX: user_x1,
        userY: user_y1,
        userLp: user_lp1,
        tokenProgram,
        associatedTokenProgram,
        systemProgram: SystemProgram.programId,
      })
      .signers([user])
      .rpc();

    const userLpBalance = await connection.getTokenAccountBalance(user_lp1);
    assert.ok(parseInt(userLpBalance.value.amount) > 0);
    console.log("Pool 1 LP tokens received:", userLpBalance.value.uiAmount);
  });

  it("Deposit liquidity in Pool 2", async () => {
    user_lp2 = (await getOrCreateAssociatedTokenAccount(connection, user, mint_lp2, user.publicKey)).address;

    const depositAmount = new BN(100 * 10 ** DECIMALS);
    const maxX = new BN(50 * 10 ** DECIMALS);
    const maxY = new BN(50 * 10 ** DECIMALS);

    await program.methods
      .deposit(depositAmount, maxX, maxY)
      .accountsStrict({
        user: user.publicKey,
        mintX: mint_x2,
        mintY: mint_y2,
        config: config2,
        mintLp: mint_lp2,
        vaultX: vault_x2,
        vaultY: vault_y2,
        userX: user_x2,
        userY: user_y2,
        userLp: user_lp2,
        tokenProgram,
        associatedTokenProgram,
        systemProgram: SystemProgram.programId,
      })
      .signers([user])
      .rpc();

    const userLpBalance = await connection.getTokenAccountBalance(user_lp2);
    assert.ok(parseInt(userLpBalance.value.amount) > 0);
    console.log("Pool 2 LP tokens received:", userLpBalance.value.uiAmount);
  });

  it("Swap in Pool 1 (3% fee) and compare with Pool 2 (1% fee)", async () => {
    const swapAmount = new BN(10 * 10 ** DECIMALS);
    const minOut = new BN(1);
    const userYBefore1 = await connection.getTokenAccountBalance(user_y1);
    await program.methods
      .swap(true, swapAmount, minOut)
      .accountsStrict({
        user: user.publicKey,
        mintX: mint_x1,
        mintY: mint_y1,
        config: config1,
        userX: user_x1,
        userY: user_y1,
        vaultX: vault_x1,
        vaultY: vault_y1,
        mintLp: mint_lp1,
        tokenProgram,
        associatedTokenProgram,
        systemProgram: SystemProgram.programId,
      })
      .signers([user])
      .rpc();

    const userYAfter1 = await connection.getTokenAccountBalance(user_y1);
    const pool1YReceived = parseInt(userYAfter1.value.amount) - parseInt(userYBefore1.value.amount);
    const userYBefore2 = await connection.getTokenAccountBalance(user_y2);
    await program.methods
      .swap(true, swapAmount, minOut)
      .accountsStrict({
        user: user.publicKey,
        mintX: mint_x2,
        mintY: mint_y2,
        config: config2,
        userX: user_x2,
        userY: user_y2,
        vaultX: vault_x2,
        vaultY: vault_y2,
        mintLp: mint_lp2,
        tokenProgram,
        associatedTokenProgram,
        systemProgram: SystemProgram.programId,
      })
      .signers([user])
      .rpc();

    const userYAfter2 = await connection.getTokenAccountBalance(user_y2);
    const pool2YReceived = parseInt(userYAfter2.value.amount) - parseInt(userYBefore2.value.amount);

    console.log("Pool 1 (3% fee) Y tokens received:", pool1YReceived / 10 ** DECIMALS);
    console.log("Pool 2 (1% fee) Y tokens received:", pool2YReceived / 10 ** DECIMALS);

    assert.ok(pool2YReceived > pool1YReceived, "Pool 2 should give better rate due to lower fee");
  });

  it("Verify different fees are stored correctly", async () => {
    const config1Account = await program.account.config.fetch(config1);
    const config2Account = await program.account.config.fetch(config2);
    
    assert.equal(config1Account.fee, 300, "Pool 1 should have 3% fee");
    assert.equal(config2Account.fee, 100, "Pool 2 should have 1% fee");
    assert.ok(config2Account.fee < config1Account.fee, "Pool 2 should have lower fee than Pool 1");
    
    console.log("✅ Multi-pool with different fees working correctly!");
    console.log(`Pool 1 fee: ${config1Account.fee} basis points (${config1Account.fee/100}%)`);
    console.log(`Pool 2 fee: ${config2Account.fee} basis points (${config2Account.fee/100}%)`);
  });
});
