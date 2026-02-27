// AssemblyScript OP_NET Contract for Activate Bitcoin
// Using native AssemblyScript types for OP_NET compatibility

declare function log(msg: string): void;
declare function sender(): string;
declare function value(): u64;
declare function blockNumber(): u64;
declare function timestamp(): u64;

// Storage functions
declare function storageSet(key: u64, value: u64): void;
declare function storageGet(key: u64): u64;
declare function storageSetString(key: u64, value: string): void;
declare function storageGetString(key: u64): string;

// Contract class
export class ActivateBitcoin {
  // Storage keys
  private static USER_ACTIVATIONS_PREFIX: u64 = 0x01;
  private static TOTAL_ACTIVATIONS: u64 = 0x02;
  private static TOTAL_USERS: u64 = 0x03;
  private static ACTIVATION_FEE: u64 = 0x04;
  
  // Constants
  private static MIN_FEE: u64 = 100; // 100 sats minimum

  /**
   * Main activation function - users call this to activate their Bitcoin
   * Requires minimum fee payment to prevent spam
   */
  public activate(): bool {
    // Get sender address
    const senderAddr: string = sender();
    
    // Check if minimum fee is sent
    if (value() < ActivateBitcoin.MIN_FEE) {
      log("Insufficient fee sent");
      return false;
    }

    // Get current user activations
    const userKey: u64 = this.getUserKey(senderAddr);
    const currentActivations: u64 = storageGet(userKey);
    
    // Update user activations
    const newActivations: u64 = currentActivations + 1;
    storageSet(userKey, newActivations);

    // Update global stats
    if (currentActivations == 0) {
      // First time user
      const totalUsers: u64 = storageGet(ActivateBitcoin.TOTAL_USERS);
      storageSet(ActivateBitcoin.TOTAL_USERS, totalUsers + 1);
      log("New user activated: " + senderAddr);
    }
    
    const totalActivations: u64 = storageGet(ActivateBitcoin.TOTAL_ACTIVATIONS);
    storageSet(ActivateBitcoin.TOTAL_ACTIVATIONS, totalActivations + 1);

    // Log activation event
    log("Bitcoin activated by: " + senderAddr + " | Count: " + newActivations.toString());
    
    return true;
  }

  /**
   * Get how many times a specific user has activated
   */
  public getUserActivations(userAddr: string): u64 {
    const userKey: u64 = this.getUserKey(userAddr);
    return storageGet(userKey);
  }

  /**
   * Get total number of activations across all users
   */
  public getTotalActivations(): u64 {
    return storageGet(ActivateBitcoin.TOTAL_ACTIVATIONS);
  }

  /**
   * Get total number of unique users
   */
  public getTotalUsers(): u64 {
    return storageGet(ActivateBitcoin.TOTAL_USERS);
  }

  /**
   * Get current activation fee
   */
  public getActivationFee(): u64 {
    const fee: u64 = storageGet(ActivateBitcoin.ACTIVATION_FEE);
    return fee > 0 ? fee : ActivateBitcoin.MIN_FEE;
  }

  /**
   * Check if user is a "Bitcoin Activator" (has at least 1 activation)
   */
  public isBitcoinActivator(userAddr: string): bool {
    return this.getUserActivations(userAddr) > 0;
  }

  /**
   * Simple initialization function
   */
  public initialize(): void {
    // Set default activation fee if not set
    if (storageGet(ActivateBitcoin.ACTIVATION_FEE) == 0) {
      storageSet(ActivateBitcoin.ACTIVATION_FEE, ActivateBitcoin.MIN_FEE);
    }
    log("Activate Bitcoin contract initialized");
  }

  // Private helper functions
  private getUserKey(userAddr: string): u64 {
    // Create unique key for each user based on their address hash
    let hash: u64 = 0;
    for (let i = 0; i < userAddr.length; i++) {
      hash = hash * 31 + userAddr.charCodeAt(i);
    }
    return ActivateBitcoin.USER_ACTIVATIONS_PREFIX + hash;
  }
}

// Export contract instance
export function instantiate(): ActivateBitcoin {
  const contract = new ActivateBitcoin();
  contract.initialize();
  return contract;
}

// Global contract instance
const contract = instantiate();
export default contract;
