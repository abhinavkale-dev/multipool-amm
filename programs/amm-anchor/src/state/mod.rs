use anchor_lang::prelude::*;

pub mod registry;
pub use registry::*;

#[account]
pub struct Config {
    pub seed: u64,
    pub authority: Option<Pubkey>,
    pub mint_x: Pubkey,
    pub mint_y: Pubkey,
    pub fee: u16,
    pub locked: bool,
    pub config_bump: u8,
    pub lp_bump: u8,
    pub registered: bool,
    pub reserved: [u8; 31],
}

impl Space for Config {
    const INIT_SPACE: usize = 8 + 8 + (1 + 32) + (32 * 2) + 2 + 1 + 1 + 1 + 1 + 31;
}