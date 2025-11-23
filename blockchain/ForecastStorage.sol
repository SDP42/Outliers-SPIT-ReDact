// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract ForecastStorage {
    uint256 public lastForecastValue;
    event ForecastStored(uint256 value, address indexed sender);

    function storeForecast(uint256 finalValue) external {
        lastForecastValue = finalValue;
        emit ForecastStored(finalValue, msg.sender);
    }
}
