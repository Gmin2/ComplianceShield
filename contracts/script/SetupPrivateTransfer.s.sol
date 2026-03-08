// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script, console} from "forge-std/Script.sol";
import {ERC1967Proxy} from "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";
import {PolicyEngine} from "@chainlink/policy-management/core/PolicyEngine.sol";
import {SimpleToken} from "../src/token/SimpleToken.sol";

interface IVault {
    function register(address token, address policyEngine) external;
    function deposit(address token, uint256 amount) external;
}

/// @title SetupPrivateTransfer
/// @notice All-in-one script: deploy token + PolicyEngine, register with Vault, deposit.
contract SetupPrivateTransfer is Script {
    address constant VAULT = 0xE588a6c73933BFD66Af9b4A07d48bcE59c0D2d13;

    function run() external {
        uint256 deployerPK = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPK);

        console.log("Deployer:", deployer);
        console.log("Vault:", VAULT);

        vm.startBroadcast(deployerPK);

        // 1. Deploy SimpleToken ERC20
        SimpleToken token = new SimpleToken("ComplianceShield Token", "CST", deployer);
        console.log("1) SimpleToken deployed at:", address(token));

        // 2. Deploy PolicyEngine (behind proxy)
        PolicyEngine impl = new PolicyEngine();
        bytes memory initData = abi.encodeWithSelector(
            PolicyEngine.initialize.selector,
            true,    // defaultAllow = true
            deployer
        );
        ERC1967Proxy proxy = new ERC1967Proxy(address(impl), initData);
        console.log("2) PolicyEngine proxy deployed at:", address(proxy));

        // 3. Mint 100 tokens to deployer
        token.mint(deployer, 100 ether);
        console.log("3) Minted 100 tokens");

        // 4. Approve Vault
        token.approve(VAULT, type(uint256).max);
        console.log("4) Approved Vault");

        // 5. Register token + PolicyEngine on Vault
        IVault(VAULT).register(address(token), address(proxy));
        console.log("5) Registered on Vault");

        // 6. Deposit 10 tokens
        IVault(VAULT).deposit(address(token), 10 ether);
        console.log("6) Deposited 10 tokens");

        vm.stopBroadcast();

        console.log("");
        console.log("=== SETUP COMPLETE ===");
        console.log("SimpleToken:        ", address(token));
        console.log("PolicyEngine proxy: ", address(proxy));
        console.log("Vault:              ", VAULT);
    }
}
