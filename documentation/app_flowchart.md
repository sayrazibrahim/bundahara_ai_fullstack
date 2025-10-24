flowchart TD
    A[Landing Page]
    B[Sign In Page]
    C[Sign Up Page]
    D[Authentication API]
    E{Authentication Successful}
    F[Dashboard]
    G[Authentication Failed Message]
    H[Sign Out]
    I[Site Header]
    J[App Sidebar]
    K[Theme Toggle]

    A --> B
    A --> C
    B --> D
    C --> D
    D --> E
    E --> F
    E --> G
    F --> I
    F --> J
    F --> K
    F --> H
    H --> D
    D --> A
    G --> B