use anchor_lang::prelude::*;

#[account]
pub struct PoolRegistry {
    pub authority: Pubkey,
    pub pools_count: u64,
    pub registry_bump: u8,
    pub reserved: [u8; 32],
}

#[account]
pub struct PoolInfo {
    pub config: Pubkey,
    pub mint_x: Pubkey,
    pub mint_y: Pubkey,
    pub fee: u16,
    pub seed: u64,
    pub authority: Option<Pubkey>,
    pub creation_time: i64,
    pub reserved: [u8; 32],
}

impl Space for PoolRegistry {
    const INIT_SPACE: usize = 8 + 32 + 8 + 1 + 32;
}

impl Space for PoolInfo {
    const INIT_SPACE: usize = 8 + 32 + 32 + 32 + 2 + 8 + (1 + 32) + 8 + 32;
}
