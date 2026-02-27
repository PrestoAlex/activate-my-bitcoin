// OP_NET Contract Integration for Activate Bitcoin
class ActivateBitcoinContract {
    constructor() {
        this.contractAddress = null; // Will be set after deployment
        this.provider = null;
        this.network = 'testnet';
        this.isInitialized = false;
    }

    // Initialize contract connection
    async initialize(contractAddress) {
        try {
            // Check if OPWallet is available
            if (typeof window.opnet === 'undefined') {
                throw new Error('OPWallet not found. Please install OPWallet extension.');
            }

            this.provider = window.opnet;
            this.contractAddress = contractAddress;
            this.isInitialized = true;
            
            console.log('Contract initialized with address:', contractAddress);
            return true;
        } catch (error) {
            console.error('Contract initialization failed:', error);
            throw error;
        }
    }

    // Get current wallet address
    async getWalletAddress() {
        if (!this.provider) {
            throw new Error('Provider not initialized');
        }
        
        try {
            const accounts = await this.provider.request({
                method: 'eth_accounts'
            });
            return accounts[0] || null;
        } catch (error) {
            console.error('Failed to get wallet address:', error);
            throw error;
        }
    }

    // Connect wallet
    async connectWallet() {
        if (!this.provider) {
            throw new Error('Provider not initialized');
        }

        try {
            const accounts = await this.provider.request({
                method: 'eth_requestAccounts'
            });
            
            if (accounts.length > 0) {
                console.log('Wallet connected:', accounts[0]);
                return accounts[0];
            } else {
                throw new Error('No accounts found');
            }
        } catch (error) {
            console.error('Wallet connection failed:', error);
            throw error;
        }
    }

    // Main activation function
    async activate(feeSats = 100) {
        if (!this.isInitialized) {
            throw new Error('Contract not initialized');
        }

        try {
            const walletAddress = await this.getWalletAddress();
            if (!walletAddress) {
                throw new Error('Wallet not connected');
            }

            // Create activation transaction
            const transaction = {
                to: this.contractAddress,
                value: feeSats, // Minimum fee in satoshis
                data: this.encodeFunctionCall('activate()', [])
            };

            // Send transaction
            const txHash = await this.provider.request({
                method: 'eth_sendTransaction',
                params: [transaction]
            });

            console.log('Activation transaction sent:', txHash);
            return txHash;
        } catch (error) {
            console.error('Activation failed:', error);
            throw error;
        }
    }

    // Get user activations count
    async getUserActivations(userAddress) {
        if (!this.isInitialized) {
            throw new Error('Contract not initialized');
        }

        try {
            const result = await this.provider.request({
                method: 'eth_call',
                params: [{
                    to: this.contractAddress,
                    data: this.encodeFunctionCall('getUserActivations(address)', [userAddress])
                }, 'latest']
            });

            return this.decodeUint256(result);
        } catch (error) {
            console.error('Failed to get user activations:', error);
            return 0;
        }
    }

    // Get total activations
    async getTotalActivations() {
        if (!this.isInitialized) {
            throw new Error('Contract not initialized');
        }

        try {
            const result = await this.provider.request({
                method: 'eth_call',
                params: [{
                    to: this.contractAddress,
                    data: this.encodeFunctionCall('getTotalActivations()', [])
                }, 'latest']
            });

            return this.decodeUint256(result);
        } catch (error) {
            console.error('Failed to get total activations:', error);
            return 0;
        }
    }

    // Get total users
    async getTotalUsers() {
        if (!this.isInitialized) {
            throw new Error('Contract not initialized');
        }

        try {
            const result = await this.provider.request({
                method: 'eth_call',
                params: [{
                    to: this.contractAddress,
                    data: this.encodeFunctionCall('getTotalUsers()', [])
                }, 'latest']
            });

            return this.decodeUint256(result);
        } catch (error) {
            console.error('Failed to get total users:', error);
            return 0;
        }
    }

    // Check if user is Bitcoin Activator
    async isBitcoinActivator(userAddress) {
        if (!this.isInitialized) {
            throw new Error('Contract not initialized');
        }

        try {
            const result = await this.provider.request({
                method: 'eth_call',
                params: [{
                    to: this.contractAddress,
                    data: this.encodeFunctionCall('isBitcoinActivator(address)', [userAddress])
                }, 'latest']
            });

            return result === '0x0000000000000000000000000000000000000000000000000000000000000001';
        } catch (error) {
            console.error('Failed to check activator status:', error);
            return false;
        }
    }

    // Helper: Encode function call
    encodeFunctionCall(functionSignature, parameters) {
        // Simple encoding for common functions
        const functionHash = this.keccak256(functionSignature).slice(0, 10);
        
        if (functionSignature === 'activate()') {
            return functionHash;
        }
        
        if (functionSignature.includes('address')) {
            const address = parameters[0].replace('0x', '');
            const paddedAddress = address.padStart(64, '0');
            return functionHash + paddedAddress;
        }
        
        return functionHash;
    }

    // Helper: Decode uint256
    decodeUint256(hex) {
        return parseInt(hex, 16);
    }

    // Simple Keccak256 hash (placeholder)
    keccak256(message) {
        // This is a simplified version - in production use proper keccak256
        const hash = require('crypto').createHash('sha256').update(message).digest('hex');
        return '0x' + hash;
    }

    // Wait for transaction confirmation
    async waitForTransaction(txHash, maxWaitTime = 30000) {
        const startTime = Date.now();
        
        while (Date.now() - startTime < maxWaitTime) {
            try {
                const receipt = await this.provider.request({
                    method: 'eth_getTransactionReceipt',
                    params: [txHash]
                });

                if (receipt) {
                    return receipt;
                }
            } catch (error) {
                // Transaction not yet mined
            }
            
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        throw new Error('Transaction confirmation timeout');
    }
}

// Export for use in main app
window.ActivateBitcoinContract = ActivateBitcoinContract;
