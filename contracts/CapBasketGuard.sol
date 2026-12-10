// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title CapBasketGuard — records a guarded tokenized-stock basket plan on Base.
/// @notice Paper-plan registry only: holds no funds, moves no securities.
/// A plan is recorded only if every leg respects the owner's concentration cap.
contract CapBasketGuard {
    struct Plan { address owner; bytes32 receiptHash; uint16 capBps; uint64 createdAt; }
    Plan[] public plans;
    event PlanRecorded(uint256 indexed id, address indexed owner, bytes32 receiptHash, uint16 capBps);

    /// @param receiptHash SHA-256 receipt of the offchain basket plan.
    /// @param capBps Maximum weight per stock, in basis points (2500 = 25%).
    /// @param legBps Weight of each leg in basis points; must sum to 10000.
    function recordPlan(bytes32 receiptHash, uint16 capBps, uint16[] calldata legBps) external returns (uint256 id) {
        require(capBps > 0 && capBps <= 10000, "bad cap");
        require(legBps.length >= 2 && legBps.length <= 20, "bad legs");
        uint256 total;
        for (uint256 i = 0; i < legBps.length; i++) {
            require(legBps[i] <= capBps, "cap violated");
            total += legBps[i];
        }
        require(total == 10000, "must sum 100%");
        id = plans.length;
        plans.push(Plan(msg.sender, receiptHash, capBps, uint64(block.timestamp)));
        emit PlanRecorded(id, msg.sender, receiptHash, capBps);
    }

    function planCount() external view returns (uint256) { return plans.length; }
}
