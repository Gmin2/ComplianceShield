// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Test} from "forge-std/Test.sol";
import {ComplianceGuard} from "../src/ComplianceGuard.sol";

contract ComplianceGuardTest is Test {
    ComplianceGuard public guard;
    address forwarder = address(0xF0);

    function setUp() public {
        guard = new ComplianceGuard(forwarder);
        guard.setForwarderAddress(address(0));
    }

    function _callOnReport(bytes memory report) internal {
        guard.onReport("", report);
    }

    function test_PauseAction() public {
        bytes memory data = abi.encode("Critical risk detected");
        bytes memory report = abi.encodePacked(uint8(1), data);

        _callOnReport(report);

        assertTrue(guard.paused());
    }

    function test_UnpauseAction() public {
        // Pause first
        _callOnReport(abi.encodePacked(uint8(1), abi.encode("test")));
        assertTrue(guard.paused());

        // Unpause
        _callOnReport(abi.encodePacked(uint8(2), ""));
        assertFalse(guard.paused());
    }

    function test_BlockAddressAction() public {
        address target = address(0xBad);
        bytes memory data = abi.encode(target);
        bytes memory report = abi.encodePacked(uint8(3), data);

        _callOnReport(report);

        assertTrue(guard.blocked(target));
    }

    function test_CheckTransferAllowed() public {
        address from = address(0x1);
        address to = address(0x2);

        assertTrue(guard.checkTransferAllowed(from, to));
    }

    function test_CheckTransferRevertsWhenPaused() public {
        _callOnReport(abi.encodePacked(uint8(1), abi.encode("pausing")));

        vm.expectRevert(ComplianceGuard.ProtocolIsPaused.selector);
        guard.checkTransferAllowed(address(0x1), address(0x2));
    }

    function test_CheckTransferRevertsWhenBlocked() public {
        address badActor = address(0xBad);
        _callOnReport(abi.encodePacked(uint8(3), abi.encode(badActor)));

        vm.expectRevert(abi.encodeWithSelector(ComplianceGuard.AddressIsBlocked.selector, badActor));
        guard.checkTransferAllowed(badActor, address(0x2));
    }

    function test_ManualUnpause() public {
        _callOnReport(abi.encodePacked(uint8(1), abi.encode("test")));
        assertTrue(guard.paused());

        guard.manualUnpause();
        assertFalse(guard.paused());
    }

    function test_ManualUnblock() public {
        address target = address(0xBad);
        _callOnReport(abi.encodePacked(uint8(3), abi.encode(target)));
        assertTrue(guard.blocked(target));

        guard.manualUnblock(target);
        assertFalse(guard.blocked(target));
    }

    function test_OnlyOwnerCanManualUnpause() public {
        _callOnReport(abi.encodePacked(uint8(1), abi.encode("test")));

        vm.prank(address(0x999));
        vm.expectRevert();
        guard.manualUnpause();
    }

    function test_RevertOnUnknownAction() public {
        bytes memory report = abi.encodePacked(uint8(99), abi.encode(uint256(0)));
        vm.expectRevert("Unknown action type");
        _callOnReport(report);
    }
}
