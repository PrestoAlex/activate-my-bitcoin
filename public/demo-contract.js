// Demo Contract Integration for Testing
class DemoBitcoinContract {
    constructor() {
        this.contractAddress = 'opt1sqz3g3q79r4mf7r4xsh4ffr7r0mlqjne5hy279d48';
        this.provider = null;
        this.isInitialized = false;
        this.demoMode = false;
    }

    async initialize() {
        try {
            // Check for different wallet providers
            if (typeof window.opnet !== 'undefined') {
                this.provider = window.opnet;
                console.log('OPWallet found');
            } else if (typeof window.ethereum !== 'undefined') {
                this.provider = window.ethereum;
                console.log('Ethereum provider found');
            } else {
                console.log('No wallet found - enabling demo mode');
                this.demoMode = true;
                this.provider = this.createDemoProvider();
            }

            this.isInitialized = true;
            console.log('Contract initialized with provider:', this.provider);
            return true;
        } catch (error) {
            console.error('Initialization failed:', error);
            throw error;
        }
    }

    createDemoProvider() {
        return {
            request: async ({ method }) => {
                console.log('Demo provider - method:', method);
                
                switch(method) {
                    case 'eth_requestAccounts':
                        return ['0x1234567890123456789012345678901234567890']; // Demo address
                    case 'eth_accounts':
                        return ['0x1234567890123456789012345678901234567890'];
                    case 'eth_sendTransaction':
                        return '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890'; // Demo tx hash
                    case 'eth_getTransactionReceipt':
                        return {
                            status: '0x1',
                            transactionHash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890'
                        };
                    default:
                        throw new Error(`Demo method ${method} not implemented`);
                }
            }
        };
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
            console.log('Attempting to connect wallet...');
            console.log('Demo mode:', this.demoMode);
            
            let accounts;
            
            if (this.provider.request) {
                accounts = await this.provider.request({
                    method: 'eth_requestAccounts'
                });
            } else {
                throw new Error('No compatible wallet connection method found');
            }
            
            console.log('Accounts result:', accounts);
            
            if (accounts && accounts.length > 0) {
                console.log('Wallet connected:', accounts[0]);
                return accounts[0];
            } else {
                throw new Error('No accounts found');
            }
        } catch (error) {
            console.error('Wallet connection failed with error:', error);
            console.error('Error details:', JSON.stringify(error, null, 2));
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
            console.log('Demo mode:', this.demoMode);

            if (this.demoMode) {
                // Simulate transaction delay
                await new Promise(resolve => setTimeout(resolve, 2000));
                console.log('Demo transaction completed');
            }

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
            
            await new Promise(resolve => setTimeout(resolve, this.demoMode ? 1000 : 2000));
        }
        
        throw new Error('Transaction confirmation timeout');
    }
}

window.DemoBitcoinContract = DemoBitcoinContract;
