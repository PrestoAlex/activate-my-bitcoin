import { u256 } from 'as-bignum/assembly';

// Global storage variables
let activationCount: Map<string, u256> = new Map<string, u256>();
let totalActivations: u256 = u256.Zero;
let totalUsers: u256 = u256.Zero;

// Main activation function
export function activate(): boolean {
    const sender: string = "0x1234567890123456789012345678901234567890"; // Mock sender for now
    
    // Check if this is a new user
    const isNewUser = !activationCount.has(sender);
    
    if (isNewUser) {
        totalUsers = u256.add(totalUsers, u256.One);
        activationCount.set(sender, u256.One);
    } else {
        const currentCount = activationCount.get(sender);
        if (currentCount) {
            activationCount.set(sender, u256.add(currentCount, u256.One));
        }
    }
    
    totalActivations = u256.add(totalActivations, u256.One);
    
    return true;
}

// Get user activation count
export function getUserActivations(user: string): u256 {
    return activationCount.get(user) || u256.Zero;
}

// Get total activations
export function getTotalActivations(): u256 {
    return totalActivations;
}

// Get total users
export function getTotalUsers(): u256 {
    return totalUsers;
}
