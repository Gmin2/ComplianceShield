// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Test} from "forge-std/Test.sol";
import {RiskRegistry} from "../src/RiskRegistry.sol";

contract RiskRegistryTest is Test {
    RiskRegistry public registry;
    address forwarder = address(0xF0);

    function setUp() public {
        registry = new RiskRegistry(forwarder);
        // Disable forwarder check for testing
        registry.setForwarderAddress(address(0));
    }

    function _callOnReport(bytes memory report) internal {
        // Empty metadata since we disabled forwarder/author checks
        registry.onReport("", report);
    }

    function test_RiskScoreReport() public {
        bytes memory data = abi.encode(
            uint256(1000), // timestamp
            int256(2500e8), // ethPrice
            int256(80000e8), // btcPrice
            uint8(1), // riskLevel = elevated
            uint256(700), // drawdownBps
            true // alertTriggered
        );
        bytes memory report = abi.encodePacked(uint8(1), data);

        _callOnReport(report);

        assertEq(registry.riskScoreCount(), 1);
        RiskRegistry.RiskScore memory score = registry.getLatestRiskScore();
        assertEq(score.timestamp, 1000);
        assertEq(score.ethPrice, 2500e8);
        assertEq(score.btcPrice, 80000e8);
        assertEq(score.riskLevel, 1);
        assertEq(score.drawdownBps, 700);
        assertTrue(score.alertTriggered);
    }

    function test_SanctionsCheckReport() public {
        address subject = address(0xdead);
        bytes32 checkHash = keccak256("check1");

        bytes memory data = abi.encode(
            uint256(2000),
            subject,
            true,
            checkHash
        );
        bytes memory report = abi.encodePacked(uint8(2), data);

        _callOnReport(report);

        assertEq(registry.sanctionsCheckCount(), 1);
        RiskRegistry.SanctionsCheck memory check = registry.getLatestSanctionsCheck();
        assertEq(check.timestamp, 2000);
        assertEq(check.subject, subject);
        assertTrue(check.sanctioned);
        assertEq(check.checkHash, checkHash);
    }

    function test_ReserveHealthReport() public {
        bytes memory data = abi.encode(
            uint256(3000),
            uint256(1000000e18),
            uint256(800000e18),
            uint256(12500), // 125%
            false
        );
        bytes memory report = abi.encodePacked(uint8(3), data);

        _callOnReport(report);

        assertEq(registry.reserveHealthCount(), 1);
        RiskRegistry.ReserveHealth memory health = registry.getLatestReserveHealth();
        assertEq(health.timestamp, 3000);
        assertEq(health.totalReserves, 1000000e18);
        assertEq(health.totalLiabilities, 800000e18);
        assertEq(health.healthRatioBps, 12500);
        assertFalse(health.undercollateralized);
    }

    function test_MultipleReports() public {
        // Submit 2 risk scores
        bytes memory data1 = abi.encode(uint256(100), int256(2000e8), int256(70000e8), uint8(0), uint256(0), false);
        bytes memory data2 = abi.encode(uint256(200), int256(1800e8), int256(65000e8), uint8(2), uint256(1600), true);

        _callOnReport(abi.encodePacked(uint8(1), data1));
        _callOnReport(abi.encodePacked(uint8(1), data2));

        assertEq(registry.riskScoreCount(), 2);
        RiskRegistry.RiskScore memory latest = registry.getLatestRiskScore();
        assertEq(latest.timestamp, 200);
        assertEq(latest.riskLevel, 2); // critical
    }

    function test_RevertOnUnknownType() public {
        bytes memory report = abi.encodePacked(uint8(99), abi.encode(uint256(0)));
        vm.expectRevert("Unknown report type");
        _callOnReport(report);
    }

    function test_RevertOnEmptyArray() public {
        vm.expectRevert("No risk scores");
        registry.getLatestRiskScore();
    }
}
