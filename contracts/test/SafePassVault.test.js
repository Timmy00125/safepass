const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SafePassVault", function () {
  let safePassVault;
  let owner;
  let user1;
  let user2;

  beforeEach(async function () {
    // Get signers
    [owner, user1, user2] = await ethers.getSigners();

    // Deploy contract
    const SafePassVault = await ethers.getContractFactory("SafePassVault");
    safePassVault = await SafePassVault.deploy();
    await safePassVault.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      const address = await safePassVault.getAddress();
      expect(address).to.be.properAddress;
    });
  });

  // Additional tests will be added when contract is implemented
});
