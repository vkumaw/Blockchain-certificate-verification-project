async function main() {
  const Cert = await ethers.getContractFactory("Certificate");
  const cert = await Cert.deploy();

  await cert.waitForDeployment();

  console.log("Deployed to:", cert.target);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});