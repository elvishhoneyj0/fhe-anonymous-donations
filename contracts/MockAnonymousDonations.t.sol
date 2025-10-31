// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "forge-std/Test.sol";
import "./MockAnonymousDonations.sol";

contract MockAnonymousDonationsTest is Test {
    MockAnonymousDonations public donationContract;
    
    address public owner = address(1);
    address public donor1 = address(2);
    address public donor2 = address(3);
    address public beneficiary1 = address(4);
    address public beneficiary2 = address(5);
    
    uint256 public constant MIN_DONATION = 0.001 ether;
    
    event DonationReceived(address indexed donor, uint256 timestamp);
    event BeneficiaryAdded(address indexed beneficiary);
    event FundsDistributed(uint256 amount, uint256 timestamp);
    
    function setUp() public {
        vm.prank(owner);
        donationContract = new MockAnonymousDonations(MIN_DONATION);
        
        // Fund test accounts
        vm.deal(donor1, 10 ether);
        vm.deal(donor2, 10 ether);
    }
    
    function testInitialState() public view {
        assertEq(donationContract.owner(), owner);
        assertEq(donationContract.minDonation(), MIN_DONATION);
        assertTrue(donationContract.campaignActive());
        assertEq(donationContract.getBeneficiaryCount(), 0);
        assertEq(donationContract.getTotalDonations(), 0);
    }
    
    function testDonateSuccess() public {
        uint256 donationAmount = 1 ether;
        
        vm.expectEmit(true, false, false, false);
        emit DonationReceived(donor1, block.timestamp);
        
        vm.prank(donor1);
        donationContract.donate{value: donationAmount}();
        
        assertEq(donationContract.getTotalDonations(), donationAmount);
    }
    
    function testDonateFailsBelowMinimum() public {
        uint256 donationAmount = 0.0001 ether; // Below minimum
        
        vm.prank(donor1);
        vm.expectRevert("Donation below minimum");
        donationContract.donate{value: donationAmount}();
    }
    
    function testDonateFailsWhenCampaignInactive() public {
        vm.prank(owner);
        donationContract.toggleCampaign();
        
        vm.prank(donor1);
        vm.expectRevert("Campaign is not active");
        donationContract.donate{value: 1 ether}();
    }
    
    function testAddBeneficiary() public {
        vm.expectEmit(true, false, false, false);
        emit BeneficiaryAdded(beneficiary1);
        
        vm.prank(owner);
        donationContract.addBeneficiary(beneficiary1);
        
        assertEq(donationContract.getBeneficiaryCount(), 1);
        assertEq(donationContract.getBeneficiary(0), beneficiary1);
        assertTrue(donationContract.isBeneficiary(beneficiary1));
    }
    
    function testAddBeneficiaryFailsNonOwner() public {
        vm.prank(donor1);
        vm.expectRevert("Only owner can call this function");
        donationContract.addBeneficiary(beneficiary1);
    }
    
    function testAddBeneficiaryFailsDuplicate() public {
        vm.startPrank(owner);
        donationContract.addBeneficiary(beneficiary1);
        
        vm.expectRevert("Beneficiary already exists");
        donationContract.addBeneficiary(beneficiary1);
        vm.stopPrank();
    }
    
    function testDistributeFunds() public {
        // Setup: Add beneficiaries and donations
        vm.startPrank(owner);
        donationContract.addBeneficiary(beneficiary1);
        donationContract.addBeneficiary(beneficiary2);
        vm.stopPrank();
        
        vm.prank(donor1);
        donationContract.donate{value: 2 ether}();
        
        vm.prank(donor2);
        donationContract.donate{value: 2 ether}();
        
        // Distribute
        vm.prank(owner);
        donationContract.distributeFunds();
        
        // Each beneficiary should get 2 ether (4 ether / 2 beneficiaries)
        assertEq(donationContract.getBeneficiaryAllocationPublic(beneficiary1), 2 ether);
        assertEq(donationContract.getBeneficiaryAllocationPublic(beneficiary2), 2 ether);
        assertEq(donationContract.getTotalDistributed(), 4 ether);
    }
    
    function testDistributeFundsFailsNoFunds() public {
        vm.startPrank(owner);
        donationContract.addBeneficiary(beneficiary1);
        
        vm.expectRevert("No funds available to distribute");
        donationContract.distributeFunds();
        vm.stopPrank();
    }
    
    function testBeneficiaryWithdraw() public {
        // Setup
        vm.startPrank(owner);
        donationContract.addBeneficiary(beneficiary1);
        vm.stopPrank();
        
        vm.prank(donor1);
        donationContract.donate{value: 2 ether}();
        
        vm.prank(owner);
        donationContract.distributeFunds();
        
        uint256 balanceBefore = beneficiary1.balance;
        
        // Withdraw
        vm.prank(beneficiary1);
        donationContract.withdraw();
        
        uint256 balanceAfter = beneficiary1.balance;
        assertEq(balanceAfter - balanceBefore, 2 ether);
        assertEq(donationContract.getBeneficiaryAllocationPublic(beneficiary1), 0);
    }
    
    function testRemoveBeneficiary() public {
        vm.startPrank(owner);
        donationContract.addBeneficiary(beneficiary1);
        donationContract.addBeneficiary(beneficiary2);
        
        assertEq(donationContract.getBeneficiaryCount(), 2);
        
        donationContract.removeBeneficiary(beneficiary1);
        
        assertEq(donationContract.getBeneficiaryCount(), 1);
        assertFalse(donationContract.isBeneficiary(beneficiary1));
        vm.stopPrank();
    }
    
    function testGetMyDonation() public {
        vm.prank(donor1);
        donationContract.donate{value: 1 ether}();
        
        vm.prank(donor1);
        uint256 myDonation = donationContract.getMyDonation();
        
        assertEq(myDonation, 1 ether);
    }
    
    function testToggleCampaign() public {
        assertTrue(donationContract.campaignActive());
        
        vm.prank(owner);
        donationContract.toggleCampaign();
        
        assertFalse(donationContract.campaignActive());
        
        vm.prank(owner);
        donationContract.toggleCampaign();
        
        assertTrue(donationContract.campaignActive());
    }
    
    function testGetAvailableFunds() public {
        vm.prank(donor1);
        donationContract.donate{value: 3 ether}();
        
        assertEq(donationContract.getAvailableFunds(), 3 ether);
        
        vm.startPrank(owner);
        donationContract.addBeneficiary(beneficiary1);
        donationContract.distributeFunds();
        vm.stopPrank();
        
        assertEq(donationContract.getAvailableFunds(), 0);
    }
    
    function testMultipleDonorsAndDistribution() public {
        // Add beneficiaries
        vm.startPrank(owner);
        donationContract.addBeneficiary(beneficiary1);
        donationContract.addBeneficiary(beneficiary2);
        vm.stopPrank();
        
        // Multiple donations
        vm.prank(donor1);
        donationContract.donate{value: 1.5 ether}();
        
        vm.prank(donor2);
        donationContract.donate{value: 2.5 ether}();
        
        vm.prank(donor1);
        donationContract.donate{value: 1 ether}();
        
        assertEq(donationContract.getTotalDonations(), 5 ether);
        
        // Distribute
        vm.prank(owner);
        donationContract.distributeFunds();
        
        // Each beneficiary gets 2.5 ether
        assertEq(donationContract.getBeneficiaryAllocationPublic(beneficiary1), 2.5 ether);
        assertEq(donationContract.getBeneficiaryAllocationPublic(beneficiary2), 2.5 ether);
    }
}

