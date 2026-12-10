// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {CapBasketGuard} from "../contracts/CapBasketGuard.sol";

/// Minimal cheatcode interface (no forge-std dependency).
interface Vm {
    function expectRevert(bytes calldata revertData) external;
    function expectEmit(bool a, bool b, bool c, bool d) external;
}

/// Foundry tests: `forge test` (foundry.toml sets src/test dirs).
/// Also compile-checked with solc in CI-less local verification.
contract CapBasketGuardTest {
    Vm internal constant vm = Vm(0x7109709ECfa91a80626fF3989D68f67F5b1DD12D);
    CapBasketGuard internal guard;
    bytes32 internal constant RECEIPT = bytes32(uint256(0xC0FFEE));

    event PlanRecorded(uint256 indexed id, address indexed owner, bytes32 receiptHash, uint16 capBps);

    function setUp() public {
        guard = new CapBasketGuard();
    }

    function _legs(uint16 a, uint16 b, uint16 c, uint16 d, uint16 e)
        internal
        pure
        returns (uint16[] memory legs)
    {
        legs = new uint16[](5);
        legs[0] = a; legs[1] = b; legs[2] = c; legs[3] = d; legs[4] = e;
    }

    function testBalancedPlanRecorded() public {
        vm.expectEmit(true, true, false, true);
        emit PlanRecorded(0, address(this), RECEIPT, 2500);
        uint256 id = guard.recordPlan(RECEIPT, 2500, _legs(2000, 2000, 2000, 2000, 2000));
        require(id == 0, "first id");
        require(guard.planCount() == 1, "count");
    }

    function testConcentratedRevertsCapViolated() public {
        vm.expectRevert(bytes("cap violated"));
        guard.recordPlan(RECEIPT, 2500, _legs(7000, 750, 750, 750, 750));
    }

    function testBadCapZero() public {
        vm.expectRevert(bytes("bad cap"));
        guard.recordPlan(RECEIPT, 0, _legs(2000, 2000, 2000, 2000, 2000));
    }

    function testBadCapOver100() public {
        vm.expectRevert(bytes("bad cap"));
        guard.recordPlan(RECEIPT, 10001, _legs(2000, 2000, 2000, 2000, 2000));
    }

    function testBadLegsTooFew() public {
        uint16[] memory legs = new uint16[](1);
        legs[0] = 10000;
        vm.expectRevert(bytes("bad legs"));
        guard.recordPlan(RECEIPT, 10000, legs);
    }

    function testBadLegsTooMany() public {
        uint16[] memory legs = new uint16[](21);
        for (uint256 i = 0; i < legs.length; i++) legs[i] = 476;
        vm.expectRevert(bytes("bad legs"));
        guard.recordPlan(RECEIPT, 10000, legs);
    }

    function testMustSum100() public {
        // 9999 bps total — the old toFixed(2) rounding bug — must revert.
        uint16[] memory legs = new uint16[](3);
        legs[0] = 3333; legs[1] = 3333; legs[2] = 3333;
        vm.expectRevert(bytes("must sum 100%"));
        guard.recordPlan(RECEIPT, 4000, legs);
    }

    function testBpsCorrectedSumAccepted() public {
        uint16[] memory legs = new uint16[](3);
        legs[0] = 3333; legs[1] = 3333; legs[2] = 3334;
        guard.recordPlan(RECEIPT, 4000, legs);
        require(guard.planCount() == 1, "count");
    }
}
