// Contract Integration for Activate Bitcoin App
class BitcoinActivationManager {
    constructor() {
        this.contract = new DemoBitcoinContract(); // Use demo contract
        this.contractAddress = 'opt1sqz3g3q79r4mf7r4xsh4ffr7r0mlqjne5hy279d48'; // New contract address
        this.isConnected = false;
        this.walletAddress = null;
        
        this.initializeEventListeners();
    }

    // Initialize all event listeners
    initializeEventListeners() {
        // Connect wallet button
        const connectBtn = document.getElementById('connectWalletBtn');
        if (connectBtn) {
            connectBtn.addEventListener('click', () => this.connectWallet());
        }

        // Activate button
        const activateBtn = document.getElementById('activateBtn');
        if (activateBtn) {
            activateBtn.addEventListener('click', () => this.handleActivation());
        }

        // Disconnect button
        const disconnectBtn = document.getElementById('disconnectBtn');
        if (disconnectBtn) {
            disconnectBtn.addEventListener('click', () => this.disconnectWallet());
        }
    }

    // Connect to OPWallet
    async connectWallet() {
        try {
            this.showLoading('connectSection', 'Connecting to wallet...');
            
            // Initialize contract
            await this.contract.initialize();
            
            // Connect wallet
            this.walletAddress = await this.contract.connectWallet();
            this.isConnected = true;
            
            // Update UI
            this.showWalletConnected();
            this.loadUserStats();
            this.loadGlobalStats();
            
        } catch (error) {
            console.error('Wallet connection failed:', error);
            this.showError('Failed to connect wallet: ' + error.message);
            this.hideLoading('connectSection');
        }
    }

    // Handle Bitcoin activation
    async handleActivation() {
        if (!this.isConnected) {
            this.showError('Please connect your wallet first');
            return;
        }

        try {
            this.showActivationFeedback('Activating Bitcoin...', 'loading');
            
            // Get activation fee
            const fee = 100; // 100 sats
            
            // Send activation transaction
            const txHash = await this.contract.activate(fee);
            
            this.showActivationFeedback('Transaction sent! Waiting for confirmation...', 'pending');
            
            // Wait for confirmation
            const receipt = await this.contract.waitForTransaction(txHash);
            
            if (receipt.status === '0x1') {
                // Success!
                this.showActivationFeedback('🔥 Bitcoin Activated Successfully! 🎉', 'success');
                
                // Update local stats
                const currentActivations = parseInt(localStorage.getItem('userActivations') || '0') + 1;
                localStorage.setItem('userActivations', currentActivations.toString());
                
                const totalActivations = parseInt(localStorage.getItem('totalActivations') || '0') + 1;
                localStorage.setItem('totalActivations', totalActivations.toString());
                
                if (currentActivations === 1) {
                    const totalUsers = parseInt(localStorage.getItem('totalUsers') || '0') + 1;
                    localStorage.setItem('totalUsers', totalUsers.toString());
                }
                
                // Update UI
                this.loadUserStats();
                this.loadGlobalStats();
                
                // Add to transaction history
                this.addTransactionToHistory(txHash, 'activation', fee);
                
            } else {
                throw new Error('Transaction failed');
            }
            
        } catch (error) {
            console.error('Activation failed:', error);
            this.showActivationFeedback('❌ Activation Failed: ' + error.message, 'error');
        }
    }

    // Load user statistics
    async loadUserStats() {
        if (!this.isConnected) return;

        try {
            // Simplified stats - just show activation count
            const activations = localStorage.getItem('userActivations') || '0';
            const userActivationsEl = document.getElementById('userActivations');
            if (userActivationsEl) {
                userActivationsEl.textContent = activations;
            }
            
        } catch (error) {
            console.error('Failed to load user stats:', error);
        }
    }

    // Load global statistics
    async loadGlobalStats() {
        if (!this.isConnected) return;

        try {
            // Simplified global stats
            const totalActivations = localStorage.getItem('totalActivations') || '0';
            const totalUsers = localStorage.getItem('totalUsers') || '0';
            
            const totalActivationsEl = document.getElementById('totalActivations');
            if (totalActivationsEl) {
                totalActivationsEl.textContent = totalActivations;
            }
            
            const totalUsersEl = document.getElementById('totalUsers');
            if (totalUsersEl) {
                totalUsersEl.textContent = totalUsers;
            }
            
        } catch (error) {
            console.error('Failed to load global stats:', error);
        }
    }

    // Add transaction to history
    addTransactionToHistory(txHash, type, amount) {
        try {
            const transactions = JSON.parse(localStorage.getItem('bitcoinTransactions') || '[]');
            transactions.push({
                hash: txHash,
                type: type,
                amount: amount,
                timestamp: new Date().toISOString()
            });
            
            // Keep only last 50 transactions
            if (transactions.length > 50) {
                transactions.splice(0, transactions.length - 50);
            }
            
            localStorage.setItem('bitcoinTransactions', JSON.stringify(transactions));
        } catch (error) {
            console.error('Failed to save transaction:', error);
        }
    }

    // Show wallet connected UI
    showWalletConnected() {
        const connectSection = document.getElementById('connectSection');
        const activationSection = document.getElementById('activationSection');
        const walletAddress = document.getElementById('walletAddress');
        
        if (connectSection) connectSection.style.display = 'none';
        if (activationSection) activationSection.style.display = 'block';
        if (walletAddress) {
            walletAddress.textContent = this.walletAddress.slice(0, 6) + '...' + this.walletAddress.slice(-4);
        }
    }

    // Disconnect wallet
    disconnectWallet() {
        this.isConnected = false;
        this.walletAddress = null;
        
        const connectSection = document.getElementById('connectSection');
        const activationSection = document.getElementById('activationSection');
        
        if (connectSection) connectSection.style.display = 'block';
        if (activationSection) activationSection.style.display = 'none';
    }

    // UI Helper Functions
    showLoading(sectionId, message) {
        const section = document.getElementById(sectionId);
        if (section) {
            const originalContent = section.innerHTML;
            section.innerHTML = `<div class="loading">${message}</div>`;
            section.dataset.originalContent = originalContent;
        }
    }

    hideLoading(sectionId) {
        const section = document.getElementById(sectionId);
        if (section && section.dataset.originalContent) {
            section.innerHTML = section.dataset.originalContent;
            delete section.dataset.originalContent;
        }
    }

    showActivationFeedback(message, type) {
        const feedback = document.getElementById('activationFeedback');
        if (feedback) {
            feedback.textContent = message;
            feedback.className = 'feedback ' + type;
            feedback.classList.remove('hidden');
            
            if (type === 'success') {
                setTimeout(() => {
                    feedback.classList.add('hidden');
                }, 5000);
            }
        }
    }

    showError(message) {
        const errorMessage = document.getElementById('errorMessage');
        const errorModal = document.getElementById('errorModal');
        
        if (errorMessage) errorMessage.textContent = message;
        if (errorModal) errorModal.classList.remove('hidden');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (errorModal) errorModal.classList.add('hidden');
        }, 5000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.bitcoinManager = new BitcoinActivationManager();
});

// Modal close handler
document.addEventListener('DOMContentLoaded', () => {
    const closeBtn = document.getElementById('closeErrorBtn');
    const errorModal = document.getElementById('errorModal');
    
    if (closeBtn && errorModal) {
        closeBtn.addEventListener('click', () => {
            errorModal.classList.add('hidden');
        });
    }
});
