import {
  createOP_NETContract,
  OP_NETContract,
  OP_20_ABI,
  Address,
  Uint256,
  Bool
} from '@opnet/contracts';

export class ActivateBitcoin extends OP_NETContract {
  // Storage variables
  private userActivations: Map<Address, Uint256> = new Map();
  private totalActivations: Uint256 = 0n;
  private totalUsers: Uint256 = 0n;
  private activationFee: Uint256 = 100n; // 100 sats minimum fee

  constructor() {
    super();
    this.initialize();
  }

  /**
   * Main activation function - users call this to activate their Bitcoin
   * Requires minimum fee payment to prevent spam
   */
  public activate(): Bool {
    // Get sender address
    const sender: Address = this.msg.sender;
    
    // Check if minimum fee is sent
    if (this.msg.value < this.activationFee) {
      return false;
    }

    // Update user activations
    const currentActivations: Uint256 = this.userActivations.get(sender) || 0n;
    this.userActivations.set(sender, currentActivations + 1n);

    // Update global stats
    if (currentActivations === 0n) {
      // First time user
      this.totalUsers += 1n;
    }
    this.totalActivations += 1n;

    // Emit activation event
    this.emitActivation(sender, currentActivations + 1n);
    
    return true;
  }

  /**
   * Get how many times a specific user has activated
   */
  public getUserActivations(user: Address): Uint256 {
    return this.userActivations.get(user) || 0n;
  }

  /**
   * Get total number of activations across all users
   */
  public getTotalActivations(): Uint256 {
    return this.totalActivations;
  }

  /**
   * Get total number of unique users
   */
  public getTotalUsers(): Uint256 {
    return this.totalUsers;
  }

  /**
   * Get top activators (simplified version)
   * Returns array of [address, activations] pairs
   */
  public getLeaderboard(): Array<[Address, Uint256]> {
    // Convert map to array and sort by activations
    const entries = Array.from(this.userActivations.entries());
    entries.sort((a, b) => {
      if (b[1] > a[1]) return 1;
      if (b[1] < a[1]) return -1;
      return 0;
    });
    
    // Return top 10
    return entries.slice(0, 10);
  }

  /**
   * Get current activation fee
   */
  public getActivationFee(): Uint256 {
    return this.activationFee;
  }

  /**
   * Update activation fee (only contract owner)
   */
  public setActivationFee(newFee: Uint256): Bool {
    // Only allow contract owner to update fee
    if (this.msg.sender !== this.owner()) {
      return false;
    }
    
    this.activationFee = newFee;
    return true;
  }

  /**
   * Check if user is a "Bitcoin Activator" (has at least 1 activation)
   */
  public isBitcoinActivator(user: Address): Bool {
    return (this.userActivations.get(user) || 0n) > 0n;
  }

  /**
   * Get user rank in leaderboard
   */
  public getUserRank(user: Address): Uint256 {
    const leaderboard = this.getLeaderboard();
    for (let i = 0; i < leaderboard.length; i++) {
      if (leaderboard[i][0] === user) {
        return BigInt(i + 1);
      }
    }
    return 0n; // Not found
  }

  // Private helper functions
  private emitActivation(user: Address, activationCount: Uint256): void {
    // Emit event for frontend to listen to
    this.log(`Activation: ${user} - Count: ${activationCount}`);
  }

  private owner(): Address {
    // For simplicity, return deployer address as owner
    // In production, you'd want proper ownership management
    return Address.from('0x0000000000000000000000000000000000000000');
  }
}

// Contract factory function
export function createActivateBitcoinContract(): ActivateBitcoin {
  return new ActivateBitcoin();
}
