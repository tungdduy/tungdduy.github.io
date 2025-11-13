# Java Singleton Resource Factory

A robust, thread-safe resource management framework for Java that uses the Service Provider Interface (SPI) to discover and manage singleton resources with proper lifecycle management.

## Features

- **Singleton Pattern**: Factory implements Bill Pugh Singleton Design for thread-safe lazy initialization
- **SPI-based Discovery**: Automatic resource discovery using Java's ServiceLoader mechanism
- **Priority-based Initialization**: Resources are initialized in order based on priority (lower values first)
- **Reverse Termination**: Resources are terminated in reverse priority order to handle dependencies
- **Thread-Safe**: All operations are thread-safe using concurrent data structures and atomic operations
- **Idempotent Operations**: Initialize and terminate methods can be safely called multiple times
- **Graceful Error Handling**: Individual resource failures don't prevent other resources from initializing
- **Shutdown Hook Support**: Automatic cleanup when JVM terminates
- **Comprehensive Logging**: Built-in logging for debugging and monitoring

## Architecture

### Core Components

1. **Resource Interface** (`com.example.resource.Resource`)
   - Defines lifecycle methods: `initialize()`, `terminate()`
   - Provides resource identification and priority
   - Implementations are discovered via SPI

2. **ResourceFactory** (`com.example.resource.ResourceFactory`)
   - Singleton factory managing all resources
   - Discovers resources using ServiceLoader
   - Handles initialization and termination lifecycle
   - Thread-safe resource access

3. **Example Implementations**
   - `DatabaseConnectionPool` - High priority (10)
   - `CacheService` - Medium priority (20)
   - `MessageQueueClient` - Low priority (30)

## Project Structure

```
java-singleton-factory/
├── src/
│   └── main/
│       ├── java/
│       │   └── com/
│       │       └── example/
│       │           ├── resource/
│       │           │   ├── Resource.java            # Resource interface
│       │           │   └── ResourceFactory.java     # Singleton factory
│       │           └── demo/
│       │               ├── DatabaseConnectionPool.java
│       │               ├── CacheService.java
│       │               ├── MessageQueueClient.java
│       │               └── DemoApplication.java     # Demo app
│       └── resources/
│           └── META-INF/
│               └── services/
│                   └── com.example.resource.Resource  # SPI config
├── pom.xml                                          # Maven build file
└── README.md                                        # This file
```

## How to Use

### 1. Implement the Resource Interface

```java
package com.mycompany;

import com.example.resource.Resource;

public class MyCustomResource implements Resource {

    @Override
    public void initialize() throws Exception {
        // Your initialization logic here
        System.out.println("Initializing MyCustomResource");
        // Connect to services, load configurations, etc.
    }

    @Override
    public void terminate() {
        // Your cleanup logic here
        System.out.println("Terminating MyCustomResource");
        // Close connections, release resources, etc.
    }

    @Override
    public String getResourceName() {
        return "MyCustomResource";
    }

    @Override
    public int getPriority() {
        return 50; // Lower numbers = higher priority
    }
}
```

### 2. Register via SPI

Create or update the file:
```
src/main/resources/META-INF/services/com.example.resource.Resource
```

Add your resource's fully qualified class name:
```
com.mycompany.MyCustomResource
```

### 3. Use the Factory

```java
import com.example.resource.ResourceFactory;
import com.example.resource.Resource;

public class Application {
    public static void main(String[] args) {
        // Get factory instance
        ResourceFactory factory = ResourceFactory.getInstance();

        // Register shutdown hook for automatic cleanup
        factory.registerShutdownHook();

        // Initialize all resources
        factory.initialize();

        // Get and use a specific resource
        Resource myResource = factory.getResource("MyCustomResource");

        // ... use your resources ...

        // Terminate all resources (optional if using shutdown hook)
        factory.terminate();
    }
}
```

## Building and Running

### Using Maven

If you have Maven installed:

```bash
# Compile
mvn clean compile

# Run the demo
mvn exec:java -Dexec.mainClass="com.example.demo.DemoApplication"

# Package as JAR
mvn clean package
```

### Using javac directly

```bash
# Navigate to project directory
cd java-singleton-factory

# Compile all Java files
javac -d target/classes \
    src/main/java/com/example/resource/*.java \
    src/main/java/com/example/demo/*.java

# Copy SPI configuration
mkdir -p target/classes/META-INF/services
cp src/main/resources/META-INF/services/* target/classes/META-INF/services/

# Run the demo
java -cp target/classes com.example.demo.DemoApplication
```

## Best Practices

### Resource Implementation

1. **Thread Safety**: Ensure your resource is thread-safe
2. **Idempotency**: Make initialize() and terminate() idempotent
3. **Error Handling**: Catch and handle exceptions appropriately
4. **No Throwing in Terminate**: Don't throw exceptions from terminate()
5. **Resource Cleanup**: Always release all acquired resources in terminate()

### Priority Guidelines

- **1-10**: Core infrastructure (databases, connection pools)
- **11-50**: Application services (caches, queues, APIs)
- **51-100**: Optional/supplementary services (monitoring, analytics)

### Example Priority Order

```
DatabaseConnectionPool    (10) ← Initialize first
CacheService             (20)
MessageQueueClient       (30)
MonitoringService        (40) ← Initialize last
                               ↓
                         Terminate in reverse order
```

## Thread Safety

The ResourceFactory provides thread-safe operations through:

- **Bill Pugh Singleton**: Thread-safe lazy initialization
- **ConcurrentHashMap**: Thread-safe resource storage
- **AtomicBoolean**: Thread-safe state management
- **Synchronized Blocks**: Protected critical sections

## Error Handling

- **Initialization Failures**: Logged but don't prevent other resources from initializing
- **Termination Errors**: Logged but don't prevent other resources from terminating
- **State Validation**: Methods validate factory state before execution
- **Graceful Degradation**: System continues operating even if some resources fail

## Logging

The framework uses `java.util.logging` for comprehensive logging:

- Resource discovery
- Initialization/termination lifecycle
- State transitions
- Error conditions
- Statistics and metrics

Configure logging levels as needed for your environment.

## Advanced Features

### Shutdown Hook

Automatically cleanup resources when JVM terminates:

```java
factory.registerShutdownHook();
```

### Resource Querying

```java
// Get specific resource
Resource db = factory.getResource("DatabaseConnectionPool");

// Get all resources
Map<String, Resource> all = factory.getAllResources();

// Check factory state
boolean ready = factory.isInitialized();
boolean done = factory.isTerminated();
```

## Testing

The demo application (`DemoApplication.java`) provides a complete example of:

1. Factory initialization
2. Resource discovery
3. Resource usage
4. Statistics and monitoring
5. Proper cleanup

Run it to see the framework in action!

## Requirements

- Java 8 or higher
- No external dependencies (uses only Java standard library)

## License

This is example code for educational and development purposes.

## Contributing

To add new resource implementations:

1. Implement the `Resource` interface
2. Add your class to the SPI configuration file
3. Set appropriate priority based on dependencies
4. Ensure thread-safety and idempotency
5. Test initialization and termination

## Support

For questions or issues, refer to the inline documentation in the source code.
