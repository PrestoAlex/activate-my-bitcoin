// Simplified OP_NET Contract Integration
class SimpleBitcoinContract {
    constructor() {
        this.contractAddress = 'opt1sqz3g3q79r4mf7r4xsh4ffr7r0mlqjne5hy279d48';
        this.provider = null;
        this.isInitialized = false;
    }

    async initialize() {
        try {
            if (typeof window.opnet === 'undefined') {
                throw new Error('OPWallet not found. Please install OPWallet extension.');
            }

            this.provider = window.opnet;
            this.isInitialized = true;
            
            console.log('Simple contract initialized');
            return true;
        } catch (error) {
            console.error('Initialization failed:', error);
            throw error;
        }
    }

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

    async activate(feeSats = 100) {
        if (!this.isInitialized) {
            throw new Error('Contract not initialized');
        }

        try {
            const walletAddress = await this.getWalletAddress();
            if (!walletAddress) {
                throw new Error('Wallet not connected');
            }

            console.log('Starting activation...');
            console.log('From:', walletAddress);
            console.log('To:', this.contractAddress);
            console.log('Value:', feeSats, 'sats');

            // Simple transaction to contract address
            const transactionParams = {
                from: walletAddress,
                to: this.contractAddress,
                value: feeSats.toString(),
                gas: '21000'
            };

            console.log('Sending transaction:', transactionParams);

            const txHash = await this.provider.request({
                method: 'eth_sendTransaction',
                params: [transactionParams]
            });

            console.log('Transaction sent:', txHash);
            return txHash;
        } catch (error) {
            console.error('Activation failed:', error);
            throw error;
        }
    }

    async waitForTransaction(txHash, maxWaitTime = 30000) {
        const startTime = Date.now();
        
        while (Date.now() - startTime < maxWaitTime) {
            try {
                const receipt = await this.provider.request({
                    method: 'eth_getTransactionReceipt',
                    params: [txHash]
                });

                if (receipt) {
                    console.log('Transaction confirmed:', receipt);
                    return receipt;
                }
            } catch (error) {
                // Transaction not yet mined
            }
            
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
        
        throw new Error('Transaction confirmation timeout');
    }
}

window.SimpleBitcoinContract = SimpleBitcoinContract;
