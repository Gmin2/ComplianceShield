// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ReceiverTemplate} from "./interfaces/ReceiverTemplate.sol";

contract RiskRegistry is ReceiverTemplate {
    // Report types
    uint8 public constant TYPE_RISK_SCORE = 1;
    uint8 public constant TYPE_SANCTIONS_CHECK = 2;
    uint8 public constant TYPE_RESERVE_HEALTH = 3;

    struct RiskScore {
        uint256 timestamp;
        int256 ethPrice;
        int256 btcPrice;
        uint8 riskLevel; // 0=safe, 1=elevated, 2=critical
        uint256 drawdownBps;
        bool alertTriggered;
    }

    struct SanctionsCheck {
        uint256 timestamp;
        address subject;
        bool sanctioned;
        bytes32 checkHash;
    }

    struct ReserveHealth {
        uint256 timestamp;
        uint256 totalReserves;
        uint256 totalLiabilities;
        uint256 healthRatioBps; // 10000 = 100%
        bool undercollateralized;
    }

    RiskScore[] public riskScores;
    SanctionsCheck[] public sanctionsChecks;
    ReserveHealth[] public reserveHealths;

    event RiskScoreRecorded(uint256 indexed timestamp, uint8 riskLevel, uint256 drawdownBps);
    event SanctionsCheckRecorded(uint256 indexed timestamp, address indexed subject, bool sanctioned);
    event ReserveHealthRecorded(uint256 indexed timestamp, uint256 healthRatioBps, bool undercollateralized);

    /** OCP-aligned attestation event — standardized compliance record for cross-chain identity */
    event OCPAttestationRecorded(
        bytes32 indexed attestationType,
        address indexed subject,
        bool approved,
        uint256 timestamp,
        bytes32 dataHash
    );

    constructor(address _forwarderAddress) ReceiverTemplate(_forwarderAddress) {}

    function _processReport(bytes calldata report) internal override {
        uint8 reportType = uint8(report[0]);
        bytes calldata data = report[1:];

        if (reportType == TYPE_RISK_SCORE) {
            _processRiskScore(data);
        } else if (reportType == TYPE_SANCTIONS_CHECK) {
            _processSanctionsCheck(data);
        } else if (reportType == TYPE_RESERVE_HEALTH) {
            _processReserveHealth(data);
        } else {
            revert("Unknown report type");
        }
    }

    function _processRiskScore(bytes calldata data) internal {
        (
            uint256 timestamp,
            int256 ethPrice,
            int256 btcPrice,
            uint8 riskLevel,
            uint256 drawdownBps,
            bool alertTriggered
        ) = abi.decode(data, (uint256, int256, int256, uint8, uint256, bool));

        riskScores.push(RiskScore({
            timestamp: timestamp,
            ethPrice: ethPrice,
            btcPrice: btcPrice,
            riskLevel: riskLevel,
            drawdownBps: drawdownBps,
            alertTriggered: alertTriggered
        }));

        emit RiskScoreRecorded(timestamp, riskLevel, drawdownBps);
        emit OCPAttestationRecorded(
            keccak256("OCP_RISK_ASSESSMENT"),
            address(0),
            riskLevel < 2,
            timestamp,
            keccak256(data)
        );
    }

    function _processSanctionsCheck(bytes calldata data) internal {
        (
            uint256 timestamp,
            address subject,
            bool sanctioned,
            bytes32 checkHash
        ) = abi.decode(data, (uint256, address, bool, bytes32));

        sanctionsChecks.push(SanctionsCheck({
            timestamp: timestamp,
            subject: subject,
            sanctioned: sanctioned,
            checkHash: checkHash
        }));

        emit SanctionsCheckRecorded(timestamp, subject, sanctioned);
        emit OCPAttestationRecorded(
            keccak256("OCP_SANCTIONS_CHECK"),
            subject,
            !sanctioned,
            timestamp,
            checkHash
        );
    }

    function _processReserveHealth(bytes calldata data) internal {
        (
            uint256 timestamp,
            uint256 totalReserves,
            uint256 totalLiabilities,
            uint256 healthRatioBps,
            bool undercollateralized
        ) = abi.decode(data, (uint256, uint256, uint256, uint256, bool));

        reserveHealths.push(ReserveHealth({
            timestamp: timestamp,
            totalReserves: totalReserves,
            totalLiabilities: totalLiabilities,
            healthRatioBps: healthRatioBps,
            undercollateralized: undercollateralized
        }));

        emit ReserveHealthRecorded(timestamp, healthRatioBps, undercollateralized);
        emit OCPAttestationRecorded(
            keccak256("OCP_RESERVE_HEALTH"),
            address(0),
            !undercollateralized,
            timestamp,
            keccak256(data)
        );
    }

    // View functions
    function getLatestRiskScore() external view returns (RiskScore memory) {
        require(riskScores.length > 0, "No risk scores");
        return riskScores[riskScores.length - 1];
    }

    function getLatestSanctionsCheck() external view returns (SanctionsCheck memory) {
        require(sanctionsChecks.length > 0, "No sanctions checks");
        return sanctionsChecks[sanctionsChecks.length - 1];
    }

    function getLatestReserveHealth() external view returns (ReserveHealth memory) {
        require(reserveHealths.length > 0, "No reserve health records");
        return reserveHealths[reserveHealths.length - 1];
    }

    function riskScoreCount() external view returns (uint256) {
        return riskScores.length;
    }

    function sanctionsCheckCount() external view returns (uint256) {
        return sanctionsChecks.length;
    }

    function reserveHealthCount() external view returns (uint256) {
        return reserveHealths.length;
    }
}
