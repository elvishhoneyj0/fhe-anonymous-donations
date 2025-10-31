// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@fhevm/solidity/lib/FHE.sol";

/**
 * @title FHEAnonymousDonations
 * @notice Privacy-preserving donation platform using Fully Homomorphic Encryption
 * @dev This contract enables anonymous donations where amounts are encrypted end-to-end
 */
contract FHEAnonymousDonations {
    // Encrypted total donations received
    euint64 private encryptedTotalDonations;
    
    // Encrypted total distributed to beneficiaries
    euint64 private encryptedTotalDistributed;
    
    // Mapping of donor address to their encrypted donation amount
    mapping(address => euint64) private encryptedDonorAmounts;
    
    // Mapping of beneficiary address to encrypted allocated amount
    mapping(address => euint64) private encryptedBeneficiaryAllocations;
    
    // Mapping to track if donor has donated (for initialization)
    mapping(address => bool) private hasDonated;
    
    // Array of beneficiary addresses
    address[] public beneficiaries;
    
    // Mapping to check if address is beneficiary (for O(1) lookup)
    mapping(address => bool) private isBeneficiaryMap;
    
    // Owner/admin of the platform
    address public immutable owner;
    
    // Minimum donation threshold (plaintext for validation)
    uint64 public immutable minDonation;
    
    // Campaign active status
    bool public campaignActive;
    
    // Reentrancy guard
    uint256 private locked = 1;
    
    // Events
    event DonationReceived(address indexed donor, bytes encryptedAmount);
    event BeneficiaryAdded(address indexed beneficiary);
    event BeneficiaryRemoved(address indexed beneficiary);
    event FundsDistributed(uint256 timestamp);
    event CampaignStatusChanged(bool active);
    
    // Errors
    error Unauthorized();
    error InvalidAddress();
    error BeneficiaryExists();
    error BeneficiaryNotFound();
    error NoBeneficiaries();
    error CampaignInactive();
    error ReentrancyGuard();
    error InvalidIndex();
    
    constructor(uint64 _minDonation) {
        require(_minDonation > 0, "Minimum donation must be greater than 0");
        owner = msg.sender;
        campaignActive = true;
        minDonation = _minDonation;
        
        // Initialize encrypted totals to zero
        encryptedTotalDonations = FHE.asEuint64(0);
        encryptedTotalDistributed = FHE.asEuint64(0);
    }
    
    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }
    
    modifier campaignIsActive() {
        if (!campaignActive) revert CampaignInactive();
        _;
    }
    
    modifier nonReentrant() {
        if (locked != 1) revert ReentrancyGuard();
        locked = 2;
        _;
        locked = 1;
    }
    
    /**
     * @notice Submit an encrypted donation
     * @param encryptedAmount The encrypted donation amount
     * @param inputProof Proof for the encrypted input
     * @dev The amount is encrypted client-side before submission
     */
    function donate(externalEuint64 encryptedAmount, bytes calldata inputProof) 
        external 
        payable 
        campaignIsActive 
        nonReentrant
    {
        // Convert input to euint64
        euint64 amount = FHE.fromExternal(encryptedAmount, inputProof);
        
        // Allow ACL for the amount
        FHE.allowThis(amount);
        FHE.allow(amount, msg.sender);
        
        // Add to donor's total (homomorphic addition)
        if (!hasDonated[msg.sender]) {
            encryptedDonorAmounts[msg.sender] = amount;
            hasDonated[msg.sender] = true;
        } else {
            encryptedDonorAmounts[msg.sender] = FHE.add(
                encryptedDonorAmounts[msg.sender], 
                amount
            );
        }
        
        // Allow ACL for donor amounts
        FHE.allowThis(encryptedDonorAmounts[msg.sender]);
        FHE.allow(encryptedDonorAmounts[msg.sender], msg.sender);
        
        // Add to total donations (homomorphic addition)
        encryptedTotalDonations = FHE.add(encryptedTotalDonations, amount);
        FHE.allowThis(encryptedTotalDonations);
        FHE.allow(encryptedTotalDonations, owner);
        
        emit DonationReceived(msg.sender, "");
    }
    
    /**
     * @notice Add a beneficiary to receive funds
     * @param beneficiary Address of the beneficiary
     */
    function addBeneficiary(address beneficiary) external onlyOwner nonReentrant {
        if (beneficiary == address(0)) revert InvalidAddress();
        if (isBeneficiaryMap[beneficiary]) revert BeneficiaryExists();
        
        beneficiaries.push(beneficiary);
        isBeneficiaryMap[beneficiary] = true;
        encryptedBeneficiaryAllocations[beneficiary] = FHE.asEuint64(0);
        
        emit BeneficiaryAdded(beneficiary);
    }
    
    /**
     * @notice Remove a beneficiary
     * @param beneficiary Address of the beneficiary to remove
     */
    function removeBeneficiary(address beneficiary) external onlyOwner nonReentrant {
        if (!isBeneficiaryMap[beneficiary]) revert BeneficiaryNotFound();
        
        // Find and remove beneficiary
        for (uint256 i = 0; i < beneficiaries.length; i++) {
            if (beneficiaries[i] == beneficiary) {
                beneficiaries[i] = beneficiaries[beneficiaries.length - 1];
                beneficiaries.pop();
                isBeneficiaryMap[beneficiary] = false;
                emit BeneficiaryRemoved(beneficiary);
                return;
            }
        }
    }
    
    /**
     * @notice Distribute funds equally among all beneficiaries
     * @dev Uses homomorphic division to split encrypted total
     */
    function distributeFunds() external onlyOwner nonReentrant {
        if (beneficiaries.length == 0) revert NoBeneficiaries();
        
        // Calculate available funds: total donations - total distributed
        euint64 availableFunds = FHE.sub(encryptedTotalDonations, encryptedTotalDistributed);
        
        // Calculate per-beneficiary share (homomorphically)
        euint64 share = FHE.div(availableFunds, uint64(beneficiaries.length));
        
        // Allocate to each beneficiary
        for (uint256 i = 0; i < beneficiaries.length; i++) {
            address beneficiary = beneficiaries[i];
            encryptedBeneficiaryAllocations[beneficiary] = FHE.add(
                encryptedBeneficiaryAllocations[beneficiary],
                share
            );
            
            // Allow ACL for beneficiary to access their allocation
            FHE.allowThis(encryptedBeneficiaryAllocations[beneficiary]);
            FHE.allow(encryptedBeneficiaryAllocations[beneficiary], beneficiary);
            FHE.allow(encryptedBeneficiaryAllocations[beneficiary], owner);
        }
        
        // Update total distributed
        euint64 totalShared = FHE.mul(share, uint64(beneficiaries.length));
        encryptedTotalDistributed = FHE.add(encryptedTotalDistributed, totalShared);
        FHE.allowThis(encryptedTotalDistributed);
        FHE.allow(encryptedTotalDistributed, owner);
        
        emit FundsDistributed(block.timestamp);
    }
    
    /**
     * @notice Get encrypted total donations (only owner can decrypt)
     * @return Sealed encrypted total for owner
     */
    function getEncryptedTotalDonations() external view onlyOwner returns (bytes memory) {
        // Note: In a real FHE environment, this would return sealed encrypted data
        return "";
    }
    
    /**
     * @notice Get encrypted total distributed (only owner can decrypt)
     * @return Sealed encrypted total for owner
     */
    function getEncryptedTotalDistributed() external view onlyOwner returns (bytes memory) {
        // Note: In a real FHE environment, this would return sealed encrypted data
        return "";
    }
    
    /**
     * @notice Get encrypted donor amount (only donor can decrypt their own)
     * @return Sealed encrypted amount for the caller
     */
    function getMyEncryptedDonation() external view returns (bytes memory) {
        if (!hasDonated[msg.sender]) {
            return "";
        }
        // Note: In a real FHE environment, this would return sealed encrypted data
        return "";
    }
    
    /**
     * @notice Get encrypted beneficiary allocation
     * @param beneficiary The beneficiary address
     * @return Sealed encrypted allocation for the beneficiary
     */
    function getBeneficiaryAllocation(address beneficiary) 
        external 
        view 
        returns (bytes memory) 
    {
        if (msg.sender != owner && msg.sender != beneficiary) revert Unauthorized();
        if (!isBeneficiaryMap[beneficiary]) revert BeneficiaryNotFound();
        
        // Note: In a real FHE environment, this would return sealed encrypted data
        return "";
    }
    
    /**
     * @notice Toggle campaign active status
     */
    function toggleCampaign() external onlyOwner {
        campaignActive = !campaignActive;
        emit CampaignStatusChanged(campaignActive);
    }
    
    /**
     * @notice Get number of beneficiaries
     */
    function getBeneficiaryCount() external view returns (uint256) {
        return beneficiaries.length;
    }
    
    /**
     * @notice Get beneficiary at index
     */
    function getBeneficiary(uint256 index) external view returns (address) {
        if (index >= beneficiaries.length) revert InvalidIndex();
        return beneficiaries[index];
    }
    
    /**
     * @notice Check if address is a beneficiary
     */
    function isBeneficiary(address addr) external view returns (bool) {
        return isBeneficiaryMap[addr];
    }
    
    /**
     * @notice Get all beneficiaries
     * @return Array of beneficiary addresses
     */
    function getAllBeneficiaries() external view returns (address[] memory) {
        return beneficiaries;
    }
    
    /**
     * @notice Check if donor has made any donations
     * @param donor Address to check
     * @return true if donor has donated
     */
    function hasDonor(address donor) external view returns (bool) {
        return hasDonated[donor];
    }
}

