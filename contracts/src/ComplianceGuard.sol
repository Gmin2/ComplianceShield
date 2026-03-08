// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ReceiverTemplate} from "./interfaces/ReceiverTemplate.sol";

contract ComplianceGuard is ReceiverTemplate {
    uint8 public constant ACTION_PAUSE = 1;
    uint8 public constant ACTION_UNPAUSE = 2;
    uint8 public constant ACTION_BLOCK_ADDRESS = 3;

    bool public paused;
    mapping(address => bool) public blocked;

    event ProtocolPaused(string reason, uint256 timestamp);
    event ProtocolUnpaused(uint256 timestamp);
    event AddressBlocked(address indexed account, uint256 timestamp);

    error ProtocolIsPaused();
    error AddressIsBlocked(address account);

    constructor(address _forwarderAddress) ReceiverTemplate(_forwarderAddress) {}

    modifier whenNotPaused() {
        if (paused) revert ProtocolIsPaused();
        _;
    }

    modifier notBlocked(address account) {
        if (blocked[account]) revert AddressIsBlocked(account);
        _;
    }

    function _processReport(bytes calldata report) internal override {
        uint8 actionType = uint8(report[0]);
        bytes calldata data = report[1:];

        if (actionType == ACTION_PAUSE) {
            (string memory reason) = abi.decode(data, (string));
            paused = true;
            emit ProtocolPaused(reason, block.timestamp);
        } else if (actionType == ACTION_UNPAUSE) {
            paused = false;
            emit ProtocolUnpaused(block.timestamp);
        } else if (actionType == ACTION_BLOCK_ADDRESS) {
            (address account) = abi.decode(data, (address));
            blocked[account] = true;
            emit AddressBlocked(account, block.timestamp);
        } else {
            revert("Unknown action type");
        }
    }

    function manualUnpause() external onlyOwner {
        paused = false;
        emit ProtocolUnpaused(block.timestamp);
    }

    function manualUnblock(address account) external onlyOwner {
        blocked[account] = false;
    }

    // Example guarded function for integration
    function checkTransferAllowed(address from, address to) external view whenNotPaused notBlocked(from) notBlocked(to) returns (bool) {
        return true;
    }
}
