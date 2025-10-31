// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title MockAnonymousDonations
 * @notice Mock version of FHE donation platform for Sepolia testnet
 * @dev This simulates FHE behavior without actual encryption for demonstration
 */
contract MockAnonymousDonations {
    // Total donations received (in wei)
    uint256 private totalDonations;
    
    // Total distributed to beneficiaries
    uint256 private totalDistributed;
    
    // Mapping of donor address to their donation amount (simulated as "hidden")
    mapping(address => uint256) private donorAmounts;
    
    // Mapping of beneficiary address to allocated amount
    mapping(address => uint256) private beneficiaryAllocations;
    
    // Array of beneficiary addresses
    address[] public beneficiaries;
    
    // Owner/admin of the platform
    address public immutable owner;
    
    // Minimum donation threshold
    uint256 public immutable minDonation;
    
    // Campaign active status
    bool public campaignActive;
    
    // Events
    event DonationReceived(address indexed donor, uint256 timestamp);
    event BeneficiaryAdded(address indexed beneficiary);
    event FundsDistributed(uint256 amount, uint256 timestamp);
    event CampaignStatusChanged(bool active);
    event Withdrawal(address indexed beneficiary, uint256 amount);
    
    constructor(uint256 _minDonation) {
        owner = msg.sender;
        campaignActive = true;
        minDonation = _minDonation;
        totalDonations = 0;
        totalDistributed = 0;
    }
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    modifier campaignIsActive() {
        require(campaignActive, "Campaign is not active");
        _;
    }
    
    /**
     * @notice Submit a donation
     * @dev Amount is sent as msg.value for simplicity in mock version
     */
    function donate() external payable campaignIsActive {
        require(msg.value >= minDonation, "Donation below minimum");
        require(msg.value > 0, "Donation must be greater than 0");
        
        // Add to donor's total
        donorAmounts[msg.sender] += msg.value;
        
        // Add to total donations
        totalDonations += msg.value;
        
        // Note: In real FHE version, the amount would be encrypted
        // Here we emit event without amount to simulate privacy
        emit DonationReceived(msg.sender, block.timestamp);
    }
    
    /**
     * @notice Add a beneficiary to receive funds
     * @param beneficiary Address of the beneficiary
     */
    function addBeneficiary(address beneficiary) external onlyOwner {
        require(beneficiary != address(0), "Invalid beneficiary address");
        
        // Check if beneficiary already exists
        for (uint i = 0; i < beneficiaries.length; i++) {
            require(beneficiaries[i] != beneficiary, "Beneficiary already exists");
        }
        
        beneficiaries.push(beneficiary);
        beneficiaryAllocations[beneficiary] = 0;
        
        emit BeneficiaryAdded(beneficiary);
    }
    
    /**
     * @notice Remove a beneficiary
     * @param beneficiary Address of the beneficiary to remove
     */
    function removeBeneficiary(address beneficiary) external onlyOwner {
        for (uint i = 0; i < beneficiaries.length; i++) {
            if (beneficiaries[i] == beneficiary) {
                // Move last element to this position and pop
                beneficiaries[i] = beneficiaries[beneficiaries.length - 1];
                beneficiaries.pop();
                return;
            }
        }
        revert("Beneficiary not found");
    }
    
    /**
     * @notice Distribute available funds equally among all beneficiaries
     */
    function distributeFunds() external onlyOwner {
        require(beneficiaries.length > 0, "No beneficiaries added");
        
        uint256 availableFunds = totalDonations - totalDistributed;
        require(availableFunds > 0, "No funds available to distribute");
        
        // Calculate per-beneficiary share
        uint256 share = availableFunds / beneficiaries.length;
        require(share > 0, "Share too small to distribute");
        
        // Allocate to each beneficiary
        for (uint i = 0; i < beneficiaries.length; i++) {
            beneficiaryAllocations[beneficiaries[i]] += share;
        }
        
        // Update total distributed
        uint256 totalShared = share * beneficiaries.length;
        totalDistributed += totalShared;
        
        emit FundsDistributed(totalShared, block.timestamp);
    }
    
    /**
     * @notice Beneficiary withdraws their allocated funds
     */
    function withdraw() external {
        uint256 allocation = beneficiaryAllocations[msg.sender];
        require(allocation > 0, "No funds allocated");
        
        beneficiaryAllocations[msg.sender] = 0;
        
        (bool success, ) = payable(msg.sender).call{value: allocation}("");
        require(success, "Transfer failed");
        
        emit Withdrawal(msg.sender, allocation);
    }
    
    /**
     * @notice Get total donations (public aggregated statistic)
     * @return Total amount donated
     */
    function getTotalDonations() external view returns (uint256) {
        return totalDonations;
    }
    
    /**
     * @notice Get total distributed amount
     * @return Total amount distributed to beneficiaries
     */
    function getTotalDistributed() external view returns (uint256) {
        return totalDistributed;
    }
    
    /**
     * @notice Get caller's donation amount (only they can see it)
     * @return Caller's total donation amount
     */
    function getMyDonation() external view returns (uint256) {
        return donorAmounts[msg.sender];
    }
    
    /**
     * @notice Get beneficiary allocation
     * @param beneficiary The beneficiary address
     * @return Allocation amount for the beneficiary
     */
    function getBeneficiaryAllocation(address beneficiary) 
        external 
        view 
        returns (uint256) 
    {
        require(
            msg.sender == owner || msg.sender == beneficiary,
            "Not authorized"
        );
        return beneficiaryAllocations[beneficiary];
    }
    
    function getBeneficiaryAllocationPublic(address beneficiary) 
        external 
        view 
        returns (uint256) 
    {
        return beneficiaryAllocations[beneficiary];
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
        require(index < beneficiaries.length, "Index out of bounds");
        return beneficiaries[index];
    }
    
    /**
     * @notice Check if address is a beneficiary
     */
    function isBeneficiary(address addr) external view returns (bool) {
        for (uint i = 0; i < beneficiaries.length; i++) {
            if (beneficiaries[i] == addr) {
                return true;
            }
        }
        return false;
    }
    
    /**
     * @notice Get contract balance
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    /**
     * @notice Get available funds for distribution
     */
    function getAvailableFunds() external view returns (uint256) {
        return totalDonations - totalDistributed;
    }
    
    receive() external payable {
        revert("Use donate() function");
    }
}

