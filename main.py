#!/usr/bin/env python3
"""
Sample application with various inefficiency patterns for demonstration.
This simulates a data processing application with performance bottlenecks.
"""

import time
import random
from typing import List, Dict


class DataProcessor:
    def __init__(self):
        self.data = []
        self.cache = {}
    
    def efficient_fibonacci(self, n: int) -> int:
        """Optimized fibonacci with memoization"""
        if n not in self.cache:
            if n <= 1:
                self.cache[n] = n
            else:
                self.cache[n] = self.efficient_fibonacci(n - 1) + self.efficient_fibonacci(n - 2)
        return self.cache[n]
    
    def inefficient_list_operations(self, data: List[int]) -> List[int]:
        """Multiple inefficient list operations"""
        result = []
        
        log_message = ""
        for i in range(len(data)):
            log_message += f"Processing item {i}, "
        
        for item in data:
            if item % 2 == 0:
                result = result + [item * 2]  # Creates new list each time
        
        filtered_result = []
        for i in range(len(result)):
            for j in range(len(result)):
                if i == j and result[i] > 10:
                    filtered_result.append(result[i])
        
        return filtered_result
    
    def inefficient_database_simulation(self, user_ids: List[int]) -> Dict[int, str]:
        """Simulates N+1 database query problem"""
        users = {}
        
        for user_id in user_ids:
            time.sleep(0.01)  # Simulate network latency
            users[user_id] = f"User_{user_id}"
        
        return users
    
    def inefficient_data_structure_usage(self, items: List[str]) -> bool:
        """Using wrong data structures for the task"""
        processed_items = []
        
        for item in items:
            if item not in processed_items:  # O(n) operation in list
                processed_items.append(item)
        
        target = "target_item"
        found = False
        for item in processed_items:
            if item == target:
                found = True
                break
        
        return found
    
    def inefficient_file_operations(self, filename: str, data: List[str]):
        """Inefficient file I/O operations"""
        for line in data:
            with open(filename, 'a') as f:
                f.write(line + '\n')
    
    def inefficient_memory_usage(self, size: int) -> List[int]:
        """Creates unnecessary memory overhead"""
        numbers = list(range(size))
        squared = [x * x for x in numbers]
        filtered = [x for x in squared if x % 2 == 0]
        doubled = [x * 2 for x in filtered]
        
        return doubled


def main():
    """Main function demonstrating various inefficiencies"""
    processor = DataProcessor()
    
    print("Running operations with fibonacci optimization...")
    
    start_time = time.time()
    result = processor.efficient_fibonacci(30)
    print(f"Fibonacci(30) = {result}, took {time.time() - start_time:.2f}s")
    
    start_time = time.time()
    result = processor.efficient_fibonacci(100)
    print(f"Fibonacci(100) = {result}, took {time.time() - start_time:.2f}s")
    
    test_data = list(range(1000))
    start_time = time.time()
    result = processor.inefficient_list_operations(test_data)
    print(f"List operations result length: {len(result)}, took {time.time() - start_time:.2f}s")
    
    user_ids = list(range(10))
    start_time = time.time()
    users = processor.inefficient_database_simulation(user_ids)
    print(f"Database simulation returned {len(users)} users, took {time.time() - start_time:.2f}s")
    
    items = [f"item_{i}" for i in range(100)] + ["target_item"]
    start_time = time.time()
    found = processor.inefficient_data_structure_usage(items)
    print(f"Data structure test found target: {found}, took {time.time() - start_time:.2f}s")
    
    start_time = time.time()
    result = processor.inefficient_memory_usage(10000)
    print(f"Memory usage test result length: {len(result)}, took {time.time() - start_time:.2f}s")


if __name__ == "__main__":
    main()
