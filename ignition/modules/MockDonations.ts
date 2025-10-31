import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const MockDonationsModule = buildModule("MockDonations", (m) => {
  // Minimum donation: 0.0000001 ETH (100000000000 wei)
  const minDonation = m.getParameter("minDonation", "100000000000");
  
  // Deploy MockAnonymousDonations contract
  const mockDonations = m.contract("MockAnonymousDonations", [minDonation]);
  
  return { mockDonations };
});

export default MockDonationsModule;
