import { ethers } from "hardhat";

async function main() {
  console.log("Deploying BadgeNFT...");
  const BadgeNFT = await ethers.getContractFactory("BadgeNFT");
  const badge = await BadgeNFT.deploy();
  await badge.waitForDeployment();
  const badgeAddress = await badge.getAddress();
  console.log("BadgeNFT deployed at:", badgeAddress);

  console.log("Deploying GreenDayCore...");
  const GreenDayCore = await ethers.getContractFactory("GreenDayCore");
  const core = await GreenDayCore.deploy(badgeAddress);
  await core.waitForDeployment();
  const coreAddress = await core.getAddress();
  console.log("GreenDayCore deployed at:", coreAddress);

  console.log("Link BadgeNFT core...");
  const tx = await badge.setCore(coreAddress);
  await tx.wait();
  console.log("BadgeNFT core set.");

  console.log(
    JSON.stringify(
      {
        BadgeNFT: badgeAddress,
        GreenDayCore: coreAddress
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});




