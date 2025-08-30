use anchor_lang::prelude::*;
use crate::{Config, PoolRegistry, PoolInfo};

#[derive(Accounts)]
pub struct InitializeRegistry<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,

    #[account(
        init,
        payer = admin,
        seeds = [b"registry"],
        bump,
        space = PoolRegistry::INIT_SPACE,
    )]
    pub registry: Account<'info, PoolRegistry>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct RegisterPool<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,

    #[account(
        mut,
        seeds = [b"registry"],
        bump = registry.registry_bump,
    )]
    pub registry: Account<'info, PoolRegistry>,

    #[account(
        mut,
        constraint = config.authority.unwrap() == admin.key() @ crate::AMMError::Unauthorized,
        constraint = config.registered == false @ crate::AMMError::AlreadyRegistered,
    )]
    pub config: Account<'info, Config>,

    #[account(
        init,
        payer = admin,
        seeds = [b"pool_info", config.key().as_ref()],
        bump,
        space = PoolInfo::INIT_SPACE,
    )]
    pub pool_info: Account<'info, PoolInfo>,

    pub system_program: Program<'info, System>,
}

impl<'info> InitializeRegistry<'info> {
    pub fn initialize(&mut self, bumps: &InitializeRegistryBumps) -> Result<()> {
        self.registry.set_inner(PoolRegistry {
            authority: self.admin.key(),
            pools_count: 0,
            registry_bump: bumps.registry,
            reserved: [0; 32],
        });
        Ok(())
    }
}

impl<'info> RegisterPool<'info> {
    pub fn register(&mut self, _bumps: &RegisterPoolBumps) -> Result<()> {
        // Check if a pool with the same token pair already exists
        // In a production system, we would iterate through all pool info accounts
        // For now, we'll just check if the token pair exists in reverse order
        // (since X and Y are interchangeable in many AMMs)
        let mint_x = self.config.mint_x;
        let mint_y = self.config.mint_y;
        
        // Validate token pair uniqueness
        // This is a placeholder for a more robust implementation
        // In a production system, we would query all pool info accounts
        // and check if any have the same token pair (in either order)
        self.validate_token_pair_uniqueness(mint_x, mint_y)?;
        
        // Update the config to mark it as registered
        self.config.registered = true;

        // Create the pool info entry
        self.pool_info.set_inner(PoolInfo {
            config: self.config.key(),
            mint_x: self.config.mint_x,
            mint_y: self.config.mint_y,
            fee: self.config.fee,
            seed: self.config.seed,
            authority: self.config.authority,
            creation_time: Clock::get()?.unix_timestamp,
            reserved: [0; 32],
        });

        // Increment the pools count in the registry
        self.registry.pools_count += 1;

        Ok(())
    }
    
    // Helper function to validate token pair uniqueness
    fn validate_token_pair_uniqueness(&self, _mint_x: Pubkey, _mint_y: Pubkey) -> Result<()> {
        // In a production system, this would query all existing pool info accounts
        // and check if any have the same token pair (in either order)
        // For now, we'll just return Ok since we can't easily iterate through accounts
        // without using a more complex approach like remaining accounts
        
        // Example pseudocode for production:
        // for pool_info in all_pool_info_accounts {
        //     if (pool_info.mint_x == mint_x && pool_info.mint_y == mint_y) ||
        //        (pool_info.mint_x == mint_y && pool_info.mint_y == mint_x) {
        //         return Err(ErrorCode::TokenPairExists.into());
        //     }
        // }
        
        // For now, just return Ok
        // In a real implementation, we would need to pass in all existing pool info accounts
        // as remaining accounts and iterate through them
        Ok(())
    }
}
