// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title ForecastStorage
 * @dev Simple contract to store forecasted sales values on-chain
 * Makes the prediction itself an immutable record
 */
contract ForecastStorage {
    struct ForecastRecord {
        uint256 value;
        uint256 timestamp;
        address storedBy;
    }
    
    ForecastRecord[] public forecasts;
    uint256 public totalForecasts;
    
    event ForecastStored(
        uint256 indexed value,
        uint256 indexed timestamp,
        address indexed storedBy
    );
    
    /**
     * @dev Store a forecasted sales value
     * @param finalValue The final forecasted sales value to store
     */
    function storeForecast(uint256 finalValue) external {
        forecasts.push(ForecastRecord({
            value: finalValue,
            timestamp: block.timestamp,
            storedBy: msg.sender
        }));
        
        totalForecasts++;
        
        emit ForecastStored(finalValue, block.timestamp, msg.sender);
    }
    
    /**
     * @dev Get the latest forecast value
     * @return The most recent forecast value
     */
    function getLatestForecast() external view returns (uint256) {
        require(forecasts.length > 0, "No forecasts stored yet");
        return forecasts[forecasts.length - 1].value;
    }
    
    /**
     * @dev Get forecast at a specific index
     * @param index The index of the forecast
     * @return value The forecast value
     * @return timestamp When it was stored
     * @return storedBy Who stored it
     */
    function getForecast(uint256 index) external view returns (
        uint256 value,
        uint256 timestamp,
        address storedBy
    ) {
        require(index < forecasts.length, "Index out of bounds");
        ForecastRecord memory record = forecasts[index];
        return (record.value, record.timestamp, record.storedBy);
    }
    
    /**
     * @dev Get all forecast values
     * @return values Array of all forecast values
     */
    function getAllForecasts() external view returns (uint256[] memory values) {
        values = new uint256[](forecasts.length);
        for (uint256 i = 0; i < forecasts.length; i++) {
            values[i] = forecasts[i].value;
        }
        return values;
    }
}

