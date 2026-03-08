// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script, console} from "forge-std/Script.sol";

interface IVault {
    function withdrawWithTicket(address token, uint256 amount, bytes calldata ticket) external;
}

/// @title WithdrawWithTicket
/// @notice Redeems a withdrawal ticket on-chain to withdraw tokens from the Vault.
///
/// Required env vars:
///   PRIVATE_KEY      - Private key of the withdrawing account
///   TOKEN_ADDRESS    - ERC20 token address
///   WITHDRAW_AMOUNT  - Amount in wei
///   TICKET           - Ticket hex string from /withdraw API
contract WithdrawWithTicket is Script {
    address constant VAULT = 0xE588a6c73933BFD66Af9b4A07d48bcE59c0D2d13;

    function run() external {
        uint256 accountPK = vm.envUint("PRIVATE_KEY");
        address account = vm.addr(accountPK);

        address tokenAddr = vm.envAddress("TOKEN_ADDRESS");
        uint256 amount = vm.envUint("WITHDRAW_AMOUNT");
        bytes memory ticket = vm.envBytes("TICKET");

        console.log("Account:", account);
        console.log("Token:", tokenAddr);
        console.log("Amount:", amount);

        vm.startBroadcast(accountPK);
        IVault(VAULT).withdrawWithTicket(tokenAddr, amount, ticket);
        vm.stopBroadcast();

        console.log("Successfully withdrew tokens from Vault");
    }
}
