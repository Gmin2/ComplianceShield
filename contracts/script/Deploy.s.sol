// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script, console} from "forge-std/Script.sol";
import {RiskRegistry} from "../src/RiskRegistry.sol";
import {ComplianceGuard} from "../src/ComplianceGuard.sol";

contract DeployScript is Script {
    function run() external {
        // Use a placeholder forwarder - will be updated later via setForwarderAddress()
        address forwarder = vm.envOr("FORWARDER_ADDRESS", address(0x1));

        vm.startBroadcast();

        RiskRegistry registry = new RiskRegistry(forwarder);
        console.log("RiskRegistry deployed at:", address(registry));

        ComplianceGuard guard = new ComplianceGuard(forwarder);
        console.log("ComplianceGuard deployed at:", address(guard));

        vm.stopBroadcast();
    }
}
