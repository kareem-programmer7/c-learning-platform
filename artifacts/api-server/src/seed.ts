import { db } from "@workspace/db";
import { lessonsTable as lessons, programsTable as programs, usersTable as users } from "@workspace/db/schema";
import bcrypt from "bcrypt";

async function seed() {
  console.log("Seeding database...");

  // Create admin user
  const hashedPassword = await bcrypt.hash("admin123", 10);
  await db.insert(users).values({
    name: "Admin User",
    email: "admin@clearn.dev",
    password: hashedPassword,
    role: "admin",
  }).onConflictDoNothing();

  // Create demo student
  const studentPassword = await bcrypt.hash("student123", 10);
  await db.insert(users).values({
    name: "Demo Student",
    email: "student@clearn.dev",
    password: studentPassword,
    role: "student",
  }).onConflictDoNothing();

  // Seed lessons for 10 modules
  const lessonData = [
    // Module 1: Introduction to C
    {
      moduleNumber: 1, orderIndex: 1, title: "What is C Programming?",
      content: "C is a general-purpose, procedural programming language developed by Dennis Ritchie at Bell Labs in 1972. It is one of the most widely used and influential programming languages ever created.\n\nC is known for:\n- Efficiency and speed\n- Close-to-hardware memory control\n- Portability across platforms\n- Foundation for many modern languages (C++, Java, Python)\n\nC programs are compiled, meaning they are converted directly to machine code, making them extremely fast.",
      syntax: null,
      example: '#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}',
      output: "Hello, World!",
      notes: "C was created as a system programming language and was used to write the Unix operating system.",
    },
    {
      moduleNumber: 1, orderIndex: 2, title: "Setting Up C Development Environment",
      content: "To write and run C programs, you need:\n1. A text editor or IDE (VS Code, Code::Blocks, Dev-C++)\n2. A C compiler (GCC is the most popular)\n3. A terminal/command prompt\n\nCompiling and running a C program:\n$ gcc program.c -o program\n$ ./program\n\nThe compilation process involves:\n- Preprocessing\n- Compilation\n- Assembly\n- Linking",
      syntax: "gcc filename.c -o outputname\n./outputname",
      example: '/* My first C program */\n#include <stdio.h>\n\nint main() {\n    printf("C is awesome!\\n");\n    return 0;\n}',
      output: "C is awesome!",
      notes: "Always save your files with the .c extension.",
    },
    {
      moduleNumber: 1, orderIndex: 3, title: "Structure of a C Program",
      content: "Every C program has a specific structure:\n\n1. Header files (#include)\n2. Global declarations\n3. main() function — the entry point\n4. Local declarations\n5. Statements and expressions\n6. return statement\n\nThe #include directive tells the compiler to include the contents of a header file. stdio.h provides input/output functions like printf() and scanf().",
      syntax: "#include <header_file.h>\n\nint main() {\n    // code here\n    return 0;\n}",
      example: '#include <stdio.h>\n#include <math.h>\n\nint main() {\n    double result = sqrt(25.0);\n    printf("Square root of 25 = %.1f\\n", result);\n    return 0;\n}',
      output: "Square root of 25 = 5.0",
      notes: "The main() function is mandatory and must return an integer (0 for success).",
    },

    // Module 2: Variables & Data Types
    {
      moduleNumber: 2, orderIndex: 1, title: "Variables in C",
      content: "A variable is a named storage location in memory that holds a value. In C, all variables must be declared before use.\n\nVariable declaration syntax:\ndata_type variable_name;\n\nVariable naming rules:\n- Must start with a letter or underscore\n- Can contain letters, digits, underscores\n- Case-sensitive (age ≠ Age)\n- Cannot use reserved keywords",
      syntax: "data_type variable_name;\ndata_type var1 = value;",
      example: '#include <stdio.h>\n\nint main() {\n    int age = 25;\n    float salary = 50000.75;\n    char grade = \'A\';\n    \n    printf("Age: %d\\n", age);\n    printf("Salary: %.2f\\n", salary);\n    printf("Grade: %c\\n", grade);\n    return 0;\n}',
      output: "Age: 25\nSalary: 50000.75\nGrade: A",
      notes: "Use meaningful variable names to make your code readable.",
    },
    {
      moduleNumber: 2, orderIndex: 2, title: "Data Types in C",
      content: "C provides several fundamental data types:\n\nInteger Types:\n- int (4 bytes): whole numbers\n- short (2 bytes): small integers\n- long (8 bytes): large integers\n- char (1 byte): single characters\n\nFloating Point Types:\n- float (4 bytes): 6-7 decimal digits\n- double (8 bytes): 15-16 decimal digits\n\nFormat specifiers for printf():\n%d - int, %f - float, %lf - double, %c - char, %s - string",
      syntax: "int x = 10;\nfloat y = 3.14;\ndouble z = 3.14159265;\nchar ch = 'A';",
      example: '#include <stdio.h>\n\nint main() {\n    int i = 100;\n    float f = 3.14f;\n    double d = 3.14159265358979;\n    char c = \'Z\';\n    \n    printf("int: %d (size: %zu bytes)\\n", i, sizeof(int));\n    printf("float: %.2f (size: %zu bytes)\\n", f, sizeof(float));\n    printf("double: %.14lf (size: %zu bytes)\\n", d, sizeof(double));\n    printf("char: %c (size: %zu bytes)\\n", c, sizeof(char));\n    return 0;\n}',
      output: "int: 100 (size: 4 bytes)\nfloat: 3.14 (size: 4 bytes)\ndouble: 3.14159265358979 (size: 8 bytes)\nchar: Z (size: 1 bytes)",
      notes: "Use sizeof() operator to check the size of any data type on your system.",
    },
    {
      moduleNumber: 2, orderIndex: 3, title: "Constants in C",
      content: "Constants are fixed values that cannot be changed during program execution.\n\nTwo ways to define constants:\n1. Using #define preprocessor directive\n2. Using const keyword\n\nEnumeration constants:\nenum Color { RED, GREEN, BLUE }; // RED=0, GREEN=1, BLUE=2",
      syntax: "#define CONSTANT_NAME value\nconst data_type variable = value;",
      example: '#include <stdio.h>\n#define PI 3.14159\n#define MAX_SIZE 100\n\nint main() {\n    const int DAYS_IN_WEEK = 7;\n    float radius = 5.0;\n    float area = PI * radius * radius;\n    \n    printf("PI = %f\\n", PI);\n    printf("Area of circle: %.2f\\n", area);\n    printf("Days in week: %d\\n", DAYS_IN_WEEK);\n    printf("Max size: %d\\n", MAX_SIZE);\n    return 0;\n}',
      output: "PI = 3.141590\nArea of circle: 78.54\nDays in week: 7\nMax size: 100",
      notes: "By convention, constant names are written in UPPERCASE.",
    },

    // Module 3: Operators
    {
      moduleNumber: 3, orderIndex: 1, title: "Arithmetic Operators",
      content: "C supports the following arithmetic operators:\n+ Addition\n- Subtraction\n* Multiplication\n/ Division\n% Modulus (remainder)\n++ Increment\n-- Decrement\n\nImportant: Integer division truncates the decimal part.\n5 / 2 = 2 (not 2.5)\n5.0 / 2 = 2.5 (float division)",
      syntax: "a + b   // Addition\na - b   // Subtraction\na * b   // Multiplication\na / b   // Division\na % b   // Modulus",
      example: '#include <stdio.h>\n\nint main() {\n    int a = 17, b = 5;\n    \n    printf("a + b = %d\\n", a + b);\n    printf("a - b = %d\\n", a - b);\n    printf("a * b = %d\\n", a * b);\n    printf("a / b = %d\\n", a / b);\n    printf("a %% b = %d\\n", a % b);\n    \n    int x = 10;\n    printf("x++ = %d\\n", x++);\n    printf("After: x = %d\\n", x);\n    printf("++x = %d\\n", ++x);\n    return 0;\n}',
      output: "a + b = 22\na - b = 12\na * b = 85\na / b = 3\na % b = 2\nx++ = 10\nAfter: x = 11\n++x = 12",
      notes: "The % operator only works with integers. Use fmod() from math.h for floating-point modulus.",
    },
    {
      moduleNumber: 3, orderIndex: 2, title: "Relational and Logical Operators",
      content: "Relational operators compare two values and return 1 (true) or 0 (false):\n== Equal to\n!= Not equal to\n> Greater than\n< Less than\n>= Greater than or equal\n<= Less than or equal\n\nLogical operators:\n&& AND - true if both are true\n|| OR - true if at least one is true\n! NOT - reverses the value",
      syntax: "a == b   // Equal\na != b   // Not equal\na > b    // Greater than\na && b   // Logical AND\na || b   // Logical OR\n!a       // Logical NOT",
      example: '#include <stdio.h>\n\nint main() {\n    int a = 10, b = 20;\n    \n    printf("a == b: %d\\n", a == b);\n    printf("a != b: %d\\n", a != b);\n    printf("a > b: %d\\n", a > b);\n    printf("a < b: %d\\n", a < b);\n    printf("a>=10 && b>=20: %d\\n", a >= 10 && b >= 20);\n    printf("a==5 || b==20: %d\\n", a == 5 || b == 20);\n    printf("!(a == b): %d\\n", !(a == b));\n    return 0;\n}',
      output: "a == b: 0\na != b: 1\na > b: 0\na < b: 1\na>=10 && b>=20: 1\na==5 || b==20: 1\n!(a == b): 1",
      notes: "In C, any non-zero value is considered true. Only 0 is false.",
    },

    // Module 4: Control Statements
    {
      moduleNumber: 4, orderIndex: 1, title: "if-else Statement",
      content: "The if-else statement allows conditional execution:\n\nif condition is true → execute if-block\nelse → execute else-block\n\nVariants:\n1. Simple if\n2. if-else\n3. if-else if-else (ladder)\n4. Nested if-else\n\nTernary operator (shortcut):\ncondition ? value_if_true : value_if_false",
      syntax: "if (condition) {\n    // executed if true\n} else if (condition2) {\n    // executed if condition2 true\n} else {\n    // executed if all false\n}",
      example: '#include <stdio.h>\n\nint main() {\n    int marks = 75;\n    char grade;\n    \n    if (marks >= 90)\n        grade = \'A\';\n    else if (marks >= 80)\n        grade = \'B\';\n    else if (marks >= 70)\n        grade = \'C\';\n    else if (marks >= 60)\n        grade = \'D\';\n    else\n        grade = \'F\';\n    \n    printf("Marks: %d, Grade: %c\\n", marks, grade);\n    \n    // Ternary\n    const char *result = (marks >= 60) ? "Pass" : "Fail";\n    printf("Result: %s\\n", result);\n    return 0;\n}',
      output: "Marks: 75, Grade: C\nResult: Pass",
      notes: "Always use braces {} even for single statements to avoid bugs.",
    },
    {
      moduleNumber: 4, orderIndex: 2, title: "Loops: for, while, do-while",
      content: "C provides three loop constructs:\n\n1. for loop: best when number of iterations is known\n2. while loop: best when condition is checked before execution\n3. do-while loop: always executes at least once\n\nLoop control:\n- break: exits the loop immediately\n- continue: skips rest of current iteration\n- goto: jumps to a labeled statement (avoid!)",
      syntax: "for (init; condition; update) { ... }\nwhile (condition) { ... }\ndo { ... } while (condition);",
      example: '#include <stdio.h>\n\nint main() {\n    // for loop\n    printf("for loop: ");\n    for (int i = 1; i <= 5; i++)\n        printf("%d ", i);\n    printf("\\n");\n    \n    // while loop\n    printf("while loop: ");\n    int j = 1;\n    while (j <= 5) {\n        printf("%d ", j);\n        j++;\n    }\n    printf("\\n");\n    \n    // do-while\n    printf("do-while: ");\n    int k = 1;\n    do {\n        printf("%d ", k++);\n    } while (k <= 5);\n    printf("\\n");\n    return 0;\n}',
      output: "for loop: 1 2 3 4 5 \nwhile loop: 1 2 3 4 5 \ndo-while: 1 2 3 4 5",
      notes: "The do-while loop guarantees at least one execution, unlike while and for loops.",
    },
    {
      moduleNumber: 4, orderIndex: 3, title: "switch Statement",
      content: "The switch statement provides multi-way branching based on the value of an expression.\n\nKey points:\n- Expression must evaluate to an integer or character\n- Each case must have a break (otherwise falls through to next case)\n- default handles all unmatched cases\n- switch is often more efficient than if-else ladders",
      syntax: "switch (expression) {\n    case value1:\n        // code\n        break;\n    case value2:\n        // code\n        break;\n    default:\n        // code\n}",
      example: '#include <stdio.h>\n\nint main() {\n    int day = 3;\n    \n    switch (day) {\n        case 1: printf("Monday\\n"); break;\n        case 2: printf("Tuesday\\n"); break;\n        case 3: printf("Wednesday\\n"); break;\n        case 4: printf("Thursday\\n"); break;\n        case 5: printf("Friday\\n"); break;\n        case 6: printf("Saturday\\n"); break;\n        case 7: printf("Sunday\\n"); break;\n        default: printf("Invalid day\\n");\n    }\n    return 0;\n}',
      output: "Wednesday",
      notes: "Don't forget the break statement! Without it, execution falls through to the next case.",
    },

    // Module 5: Functions
    {
      moduleNumber: 5, orderIndex: 1, title: "Introduction to Functions",
      content: "A function is a block of code that performs a specific task. Functions promote code reusability and modularity.\n\nFunction components:\n1. Function declaration (prototype)\n2. Function definition\n3. Function call\n\nAdvantages of functions:\n- Code reusability\n- Better organization\n- Easier debugging\n- Reduces redundancy",
      syntax: "// Declaration\nreturn_type function_name(parameter_list);\n\n// Definition\nreturn_type function_name(parameters) {\n    // body\n    return value;\n}",
      example: '#include <stdio.h>\n\n// Function declaration\nint add(int a, int b);\nfloat average(int arr[], int size);\n\n// Function definitions\nint add(int a, int b) {\n    return a + b;\n}\n\nfloat average(int arr[], int size) {\n    int sum = 0;\n    for (int i = 0; i < size; i++) sum += arr[i];\n    return (float)sum / size;\n}\n\nint main() {\n    printf("3 + 7 = %d\\n", add(3, 7));\n    int nums[] = {10, 20, 30, 40, 50};\n    printf("Average: %.1f\\n", average(nums, 5));\n    return 0;\n}',
      output: "3 + 7 = 10\nAverage: 30.0",
      notes: "Always declare functions before calling them, or define them before main().",
    },
    {
      moduleNumber: 5, orderIndex: 2, title: "Recursion in C",
      content: "Recursion is a technique where a function calls itself to solve a problem.\n\nA recursive function must have:\n1. Base case: condition that stops recursion\n2. Recursive case: function calls itself with simpler input\n\nRecursion vs Iteration:\n- Recursion: cleaner code, higher memory usage\n- Iteration: more efficient, less memory\n\nCommon recursive problems:\n- Factorial, Fibonacci, Binary search, Tower of Hanoi",
      syntax: "return_type recursive_function(params) {\n    if (base_case) return value;  // stop\n    return recursive_function(simpler_params);\n}",
      example: '#include <stdio.h>\n\n// Factorial using recursion\nlong factorial(int n) {\n    if (n <= 1) return 1;  // base case\n    return n * factorial(n - 1);  // recursive case\n}\n\n// Fibonacci\nint fibonacci(int n) {\n    if (n <= 1) return n;\n    return fibonacci(n - 1) + fibonacci(n - 2);\n}\n\nint main() {\n    for (int i = 1; i <= 7; i++)\n        printf("%d! = %ld\\n", i, factorial(i));\n    \n    printf("\\nFibonacci: ");\n    for (int i = 0; i < 8; i++)\n        printf("%d ", fibonacci(i));\n    printf("\\n");\n    return 0;\n}',
      output: "1! = 1\n2! = 2\n3! = 6\n4! = 24\n5! = 120\n6! = 720\n7! = 5040\n\nFibonacci: 0 1 1 2 3 5 8 13",
      notes: "Always define a base case to prevent infinite recursion and stack overflow.",
    },

    // Module 6: Arrays & Strings
    {
      moduleNumber: 6, orderIndex: 1, title: "Arrays in C",
      content: "An array is a collection of elements of the same data type stored in contiguous memory.\n\nKey properties:\n- Fixed size (set at declaration)\n- Zero-indexed (first element at index 0)\n- Stored contiguously in memory\n- Name is a pointer to first element\n\nMulti-dimensional arrays:\n- 2D arrays: rows × columns\n- Access with arr[row][col]",
      syntax: "data_type array_name[size];\ndata_type array_name[size] = {val1, val2, ...};\ndata_type matrix[rows][cols];",
      example: '#include <stdio.h>\n\nint main() {\n    int arr[5] = {10, 20, 30, 40, 50};\n    \n    // Print elements\n    printf("Array: ");\n    for (int i = 0; i < 5; i++)\n        printf("%d ", arr[i]);\n    printf("\\n");\n    \n    // Find max\n    int max = arr[0];\n    for (int i = 1; i < 5; i++)\n        if (arr[i] > max) max = arr[i];\n    printf("Max: %d\\n", max);\n    \n    // 2D array\n    int matrix[2][3] = {{1,2,3},{4,5,6}};\n    printf("Matrix:\\n");\n    for (int i = 0; i < 2; i++) {\n        for (int j = 0; j < 3; j++)\n            printf("%d ", matrix[i][j]);\n        printf("\\n");\n    }\n    return 0;\n}',
      output: "Array: 10 20 30 40 50 \nMax: 50\nMatrix:\n1 2 3 \n4 5 6",
      notes: "C does not check array bounds. Accessing out-of-bounds memory causes undefined behavior.",
    },
    {
      moduleNumber: 6, orderIndex: 2, title: "Strings in C",
      content: "In C, strings are character arrays terminated by a null character '\\0'.\n\nString functions (from string.h):\n- strlen(s): length of string\n- strcpy(dest, src): copy string\n- strcat(dest, src): concatenate\n- strcmp(s1, s2): compare strings\n- strchr(s, ch): find character\n- strstr(s, sub): find substring\n\nScanf with strings: scanf(\"%s\", str) reads until whitespace",
      syntax: 'char str[50] = "Hello";\nchar str2[] = {\'H\',\'i\',\'\\0\'};',
      example: '#include <stdio.h>\n#include <string.h>\n\nint main() {\n    char s1[50] = "Hello";\n    char s2[] = "World";\n    \n    printf("s1: %s\\n", s1);\n    printf("Length: %zu\\n", strlen(s1));\n    \n    strcat(s1, " ");\n    strcat(s1, s2);\n    printf("Concatenated: %s\\n", s1);\n    printf("New length: %zu\\n", strlen(s1));\n    \n    // Compare\n    if (strcmp("abc", "abc") == 0)\n        printf("Strings are equal\\n");\n    \n    // Copy\n    char dest[50];\n    strcpy(dest, "Copied!");\n    printf("Dest: %s\\n", dest);\n    return 0;\n}',
      output: "s1: Hello\nLength: 5\nConcatenated: Hello World\nNew length: 11\nStrings are equal\nDest: Copied!",
      notes: "Always ensure destination arrays are large enough to hold the result when using strcpy and strcat.",
    },

    // Module 7: Pointers
    {
      moduleNumber: 7, orderIndex: 1, title: "Introduction to Pointers",
      content: "A pointer is a variable that stores the memory address of another variable.\n\nKey pointer operators:\n& (address-of): returns the memory address of a variable\n* (dereference): accesses the value at the address stored in pointer\n\nWhy use pointers?\n- Pass by reference (modify original variable)\n- Dynamic memory allocation\n- Efficient array/string handling\n- Building data structures (linked lists, trees)",
      syntax: "data_type *pointer_name;\npointer_name = &variable;\n*pointer_name = value; // dereference",
      example: '#include <stdio.h>\n\nvoid increment(int *n) {\n    (*n)++;  // modify original\n}\n\nint main() {\n    int x = 42;\n    int *ptr = &x;\n    \n    printf("x = %d\\n", x);\n    printf("Address of x: %p\\n", (void*)&x);\n    printf("ptr holds: %p\\n", (void*)ptr);\n    printf("*ptr = %d\\n", *ptr);\n    \n    *ptr = 100;  // change x through pointer\n    printf("After *ptr=100, x = %d\\n", x);\n    \n    increment(&x);\n    printf("After increment: x = %d\\n", x);\n    return 0;\n}',
      output: "x = 42\nAddress of x: 0x7fff...\nptr holds: 0x7fff...\n*ptr = 42\nAfter *ptr=100, x = 100\nAfter increment: x = 101",
      notes: "Always initialize pointers before using them. Uninitialized pointers (wild pointers) cause crashes.",
    },
    {
      moduleNumber: 7, orderIndex: 2, title: "Pointers and Arrays",
      content: "In C, array names are pointers to the first element. This means:\n\narr[i] is equivalent to *(arr + i)\n&arr[i] is equivalent to arr + i\n\nPointer arithmetic:\n- ptr + 1 moves to the next element (adds sizeof(type) bytes)\n- ptr++ increments to next element\n- ptr2 - ptr1 gives the number of elements between them\n\nPointers can be used to iterate arrays efficiently.",
      syntax: "int arr[5] = {1,2,3,4,5};\nint *ptr = arr;  // ptr points to arr[0]\n*(ptr + 2)       // same as arr[2]",
      example: '#include <stdio.h>\n\nint sumArray(int *arr, int n) {\n    int sum = 0;\n    for (int *p = arr; p < arr + n; p++)\n        sum += *p;\n    return sum;\n}\n\nint main() {\n    int nums[] = {10, 20, 30, 40, 50};\n    int *p = nums;\n    \n    printf("Array via pointer: ");\n    for (int i = 0; i < 5; i++)\n        printf("%d ", *(p + i));\n    printf("\\n");\n    \n    printf("nums[2] = %d\\n", nums[2]);\n    printf("*(nums+2) = %d\\n", *(nums + 2));\n    printf("Sum = %d\\n", sumArray(nums, 5));\n    return 0;\n}',
      output: "Array via pointer: 10 20 30 40 50 \nnums[2] = 30\n*(nums+2) = 30\nSum = 150",
      notes: "Array names are constant pointers. You cannot do arr++ but you can do ptr++ if ptr is a regular pointer.",
    },

    // Module 8: Structures & Unions
    {
      moduleNumber: 8, orderIndex: 1, title: "Structures in C",
      content: "A structure (struct) groups related variables of different data types under one name.\n\nKey features:\n- Members can be of different types\n- Access with . (dot operator) for variables\n- Access with -> (arrow operator) for pointers\n- Structures can be nested\n- Structures can be used in arrays\n\nUse typedef to create an alias for a struct type.",
      syntax: "struct StructName {\n    type member1;\n    type member2;\n};\nstruct StructName var;\nvar.member1 = value;",
      example: '#include <stdio.h>\n#include <string.h>\n\ntypedef struct {\n    char name[50];\n    int age;\n    float gpa;\n} Student;\n\nvoid printStudent(Student *s) {\n    printf("Name: %s, Age: %d, GPA: %.2f\\n",\n           s->name, s->age, s->gpa);\n}\n\nint main() {\n    Student s1 = {"Alice", 20, 3.85};\n    Student s2;\n    \n    strcpy(s2.name, "Bob");\n    s2.age = 22;\n    s2.gpa = 3.5;\n    \n    printStudent(&s1);\n    printStudent(&s2);\n    printf("Student size: %zu bytes\\n", sizeof(Student));\n    return 0;\n}',
      output: "Name: Alice, Age: 20, GPA: 3.85\nName: Bob, Age: 22, GPA: 3.50\nStudent size: 60 bytes",
      notes: "Use typedef struct to avoid writing 'struct' every time you declare a variable.",
    },
    {
      moduleNumber: 8, orderIndex: 2, title: "Unions and Enumerations",
      content: "Union: like a struct, but all members share the same memory location. Size equals the size of the largest member.\n\nEnumeration (enum): defines a set of named integer constants.\n\nKey differences:\n- struct: each member has its own memory\n- union: all members share the same memory (only one can be used at a time)\n\nEnum values start at 0 by default but can be customized.",
      syntax: "union UnionName {\n    int i;\n    float f;\n    char c;\n};\n\nenum EnumName { CONST1, CONST2, CONST3 };",
      example: '#include <stdio.h>\n\nunion Data {\n    int i;\n    float f;\n    char str[20];\n};\n\nenum Direction { NORTH, SOUTH, EAST, WEST };\n\nint main() {\n    union Data d;\n    printf("Union size: %zu bytes\\n", sizeof(d));\n    \n    d.i = 42;\n    printf("d.i = %d\\n", d.i);\n    \n    d.f = 3.14f;\n    printf("d.f = %.2f\\n", d.f);\n    printf("d.i after f = %d (corrupted)\\n", d.i);\n    \n    enum Direction dir = EAST;\n    printf("Direction: %d\\n", dir);\n    \n    const char *names[] = {"North","South","East","West"};\n    printf("Going: %s\\n", names[dir]);\n    return 0;\n}',
      output: "Union size: 20 bytes\nd.i = 42\nd.f = 3.14\nd.i after f = 1078523331 (corrupted)\nDirection: 2\nGoing: East",
      notes: "In a union, writing to one member and reading from another gives undefined behavior.",
    },

    // Module 9: File Handling
    {
      moduleNumber: 9, orderIndex: 1, title: "File I/O in C",
      content: "C provides functions for reading and writing files through FILE pointers.\n\nFile modes:\n\"r\" - read only\n\"w\" - write (creates/truncates)\n\"a\" - append\n\"r+\" - read and write\n\"rb\", \"wb\" - binary modes\n\nKey functions:\nfopen() - open file\nfclose() - close file\nfprintf() - write formatted\nfscanf() - read formatted\nfgets() - read line\nfputs() - write string\nfeof() - check end of file",
      syntax: 'FILE *fp = fopen("filename", "mode");\nif (fp == NULL) { /* error */ }\n// use fp\nfclose(fp);',
      example: '#include <stdio.h>\n\nint main() {\n    // Write to file\n    FILE *fp = fopen("test.txt", "w");\n    if (fp == NULL) {\n        printf("Error opening file\\n");\n        return 1;\n    }\n    fprintf(fp, "Line 1: Hello, File!\\n");\n    fprintf(fp, "Line 2: C file I/O\\n");\n    fprintf(fp, "Line 3: Learning C\\n");\n    fclose(fp);\n    printf("File written successfully.\\n");\n    \n    // Read from file\n    fp = fopen("test.txt", "r");\n    char line[100];\n    printf("File contents:\\n");\n    while (fgets(line, sizeof(line), fp) != NULL)\n        printf("%s", line);\n    fclose(fp);\n    return 0;\n}',
      output: "File written successfully.\nFile contents:\nLine 1: Hello, File!\nLine 2: C file I/O\nLine 3: Learning C",
      notes: "Always check if fopen() returned NULL. Always close files with fclose() when done.",
    },

    // Module 10: Advanced Concepts
    {
      moduleNumber: 10, orderIndex: 1, title: "Dynamic Memory Allocation",
      content: "C allows manual memory management using functions from stdlib.h:\n\nmalloc(size): allocates uninitialized memory\ncalloc(n, size): allocates zeroed memory for n elements\nrealloc(ptr, size): resizes allocated memory\nfree(ptr): releases allocated memory\n\nMemory segments:\n- Stack: local variables, function calls (automatic)\n- Heap: dynamically allocated (manual management)\n- Static/Global: program lifetime\n\nAlways free() memory after use to prevent memory leaks!",
      syntax: "int *ptr = (int*)malloc(n * sizeof(int));\nif (ptr == NULL) { /* allocation failed */ }\nfree(ptr);",
      example: '#include <stdio.h>\n#include <stdlib.h>\n\nint main() {\n    int n = 5;\n    \n    // malloc: uninitialized\n    int *arr = (int*)malloc(n * sizeof(int));\n    if (arr == NULL) { printf("Alloc failed\\n"); return 1; }\n    \n    for (int i = 0; i < n; i++) arr[i] = (i+1) * 10;\n    \n    printf("malloc array: ");\n    for (int i = 0; i < n; i++) printf("%d ", arr[i]);\n    printf("\\n");\n    \n    // realloc: resize\n    arr = (int*)realloc(arr, 7 * sizeof(int));\n    arr[5] = 60; arr[6] = 70;\n    printf("After realloc (7): ");\n    for (int i = 0; i < 7; i++) printf("%d ", arr[i]);\n    printf("\\n");\n    \n    free(arr);\n    printf("Memory freed.\\n");\n    return 0;\n}',
      output: "malloc array: 10 20 30 40 50 \nAfter realloc (7): 10 20 30 40 50 60 70 \nMemory freed.",
      notes: "Tools like Valgrind can detect memory leaks. In production C code, every malloc must have a corresponding free.",
    },
    {
      moduleNumber: 10, orderIndex: 2, title: "Preprocessor Directives",
      content: "The C preprocessor runs before compilation and handles directives starting with #.\n\nCommon directives:\n#include - include header files\n#define - define macros/constants\n#ifdef/#ifndef - conditional compilation\n#pragma - compiler-specific instructions\n#undef - undefine a macro\n\nMacros with arguments:\n#define MAX(a,b) ((a) > (b) ? (a) : (b))\n\nFile guards prevent double inclusion:\n#ifndef HEADER_H\n#define HEADER_H\n// ... header content\n#endif",
      syntax: "#define NAME value\n#define MACRO(x) expression\n#ifdef SYMBOL\n// compiled if defined\n#endif",
      example: '#include <stdio.h>\n\n#define PI 3.14159265\n#define SQUARE(x) ((x) * (x))\n#define MAX(a, b) ((a) > (b) ? (a) : (b))\n#define MIN(a, b) ((a) < (b) ? (a) : (b))\n\n#define DEBUG 1  // comment to disable debug output\n\nint main() {\n    printf("PI = %.5f\\n", PI);\n    printf("SQUARE(6) = %d\\n", SQUARE(6));\n    printf("MAX(12, 8) = %d\\n", MAX(12, 8));\n    printf("MIN(12, 8) = %d\\n", MIN(12, 8));\n    \n    #ifdef DEBUG\n    printf("[DEBUG] This is a debug message\\n");\n    #endif\n    \n    return 0;\n}',
      output: "PI = 3.14159\nSQUARE(6) = 36\nMAX(12, 8) = 12\nMIN(12, 8) = 8\n[DEBUG] This is a debug message",
      notes: "Always wrap macro arguments in parentheses to avoid operator precedence issues.",
    },
  ];

  const insertedLessons: number[] = [];
  for (const lesson of lessonData) {
    const [inserted] = await db.insert(lessons).values(lesson).onConflictDoNothing().returning({ id: lessons.id });
    if (inserted) insertedLessons.push(inserted.id);
  }
  console.log(`Inserted ${insertedLessons.length} lessons`);

  // Seed programs
  const programData = [
    // Basic Programs
    { title: "Hello World", category: "Basic Programs", problemStatement: "Write a C program to print 'Hello, World!' to the console.", code: '#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}', output: "Hello, World!", explanation: "1. #include <stdio.h> imports the standard I/O library.\n2. main() is the entry point of every C program.\n3. printf() prints text to the console.\n4. \\n is the newline escape character.\n5. return 0 indicates successful program execution." },
    { title: "Sum of Two Numbers", category: "Basic Programs", problemStatement: "Write a C program to read two integers and print their sum.", code: '#include <stdio.h>\n\nint main() {\n    int a, b, sum;\n    printf("Enter two numbers: ");\n    scanf("%d %d", &a, &b);\n    sum = a + b;\n    printf("Sum = %d\\n", sum);\n    return 0;\n}', output: "Enter two numbers: 15 25\nSum = 40", explanation: "1. Declare three int variables: a, b, sum.\n2. printf() prompts the user for input.\n3. scanf() reads two integers from the user.\n4. The & operator gives the address of variables for scanf.\n5. Calculate sum = a + b and print with printf." },
    { title: "Fahrenheit to Celsius", category: "Basic Programs", problemStatement: "Write a C program to convert temperature from Fahrenheit to Celsius.", code: '#include <stdio.h>\n\nint main() {\n    float fahrenheit, celsius;\n    printf("Enter temperature in Fahrenheit: ");\n    scanf("%f", &fahrenheit);\n    celsius = (fahrenheit - 32) * 5.0 / 9.0;\n    printf("%.2f F = %.2f C\\n", fahrenheit, celsius);\n    return 0;\n}', output: "Enter temperature in Fahrenheit: 98.6\n98.60 F = 37.00 C", explanation: "1. Declare float variables for fahrenheit and celsius.\n2. Read fahrenheit with scanf using %f format.\n3. Apply formula: C = (F - 32) × 5/9.\n4. Use 5.0/9.0 (not 5/9) to get float division.\n5. Print with 2 decimal places using %.2f." },
    { title: "Simple Calculator", category: "Basic Programs", problemStatement: "Write a C program to create a simple calculator using switch statement.", code: '#include <stdio.h>\n\nint main() {\n    float a, b, result;\n    char op;\n    printf("Enter expression (e.g. 5 + 3): ");\n    scanf("%f %c %f", &a, &op, &b);\n    switch (op) {\n        case \'+\': result = a + b; break;\n        case \'-\': result = a - b; break;\n        case \'*\': result = a * b; break;\n        case \'/\':\n            if (b == 0) { printf("Error: Division by zero\\n"); return 1; }\n            result = a / b;\n            break;\n        default:\n            printf("Invalid operator\\n");\n            return 1;\n    }\n    printf("%.2f %c %.2f = %.2f\\n", a, op, b, result);\n    return 0;\n}', output: "Enter expression (e.g. 5 + 3): 10 / 4\n10.00 / 4.00 = 2.50", explanation: "1. Read two floats and an operator character.\n2. Use switch to select the correct operation.\n3. Division by zero is checked before dividing.\n4. break prevents fall-through to next cases.\n5. default handles unknown operators." },
    { title: "Find Largest of Three Numbers", category: "Basic Programs", problemStatement: "Write a C program to find the largest of three integers entered by the user.", code: '#include <stdio.h>\n\nint main() {\n    int a, b, c, largest;\n    printf("Enter three numbers: ");\n    scanf("%d %d %d", &a, &b, &c);\n    if (a >= b && a >= c)\n        largest = a;\n    else if (b >= a && b >= c)\n        largest = b;\n    else\n        largest = c;\n    printf("Largest = %d\\n", largest);\n    return 0;\n}', output: "Enter three numbers: 45 72 38\nLargest = 72", explanation: "1. Read three integers from the user.\n2. First check if a is largest (>= both b and c).\n3. Then check if b is largest.\n4. If neither, c must be the largest.\n5. Print the largest value." },

    // Pattern Programs
    { title: "Right Triangle Star Pattern", category: "Pattern Programs", problemStatement: "Write a C program to print a right-angled triangle star pattern of n rows.", code: '#include <stdio.h>\n\nint main() {\n    int n = 5;\n    printf("Right Triangle (n=%d):\\n", n);\n    for (int i = 1; i <= n; i++) {\n        for (int j = 1; j <= i; j++)\n            printf("* ");\n        printf("\\n");\n    }\n    return 0;\n}', output: "Right Triangle (n=5):\n* \n* * \n* * * \n* * * * \n* * * * * ", explanation: "1. Outer loop runs n times (for each row).\n2. Inner loop runs i times (i increases with each row).\n3. Print a star for each iteration of inner loop.\n4. After inner loop, print newline for next row.\n5. Row 1 has 1 star, row 2 has 2, etc." },
    { title: "Pyramid Pattern", category: "Pattern Programs", problemStatement: "Write a C program to print a centered pyramid of stars.", code: '#include <stdio.h>\n\nint main() {\n    int n = 5;\n    for (int i = 1; i <= n; i++) {\n        for (int j = i; j < n; j++)\n            printf(" ");\n        for (int j = 1; j <= (2*i - 1); j++)\n            printf("*");\n        printf("\\n");\n    }\n    return 0;\n}', output: "    *\n   ***\n  *****\n *******\n*********", explanation: "1. Outer loop iterates for each row.\n2. First inner loop prints spaces: (n-i) spaces per row.\n3. Second inner loop prints 2*i-1 stars.\n4. Row 1: 4 spaces, 1 star; Row 2: 3 spaces, 3 stars...\n5. This creates the centered pyramid effect." },
    { title: "Number Pattern Triangle", category: "Pattern Programs", problemStatement: "Write a C program to print a triangle where each row contains numbers 1 to that row number.", code: '#include <stdio.h>\n\nint main() {\n    int n = 5;\n    for (int i = 1; i <= n; i++) {\n        for (int j = 1; j <= i; j++)\n            printf("%d ", j);\n        printf("\\n");\n    }\n    return 0;\n}', output: "1 \n1 2 \n1 2 3 \n1 2 3 4 \n1 2 3 4 5 ", explanation: "1. Outer loop i goes from 1 to n.\n2. Inner loop j goes from 1 to i.\n3. Print j (not i) so each row starts at 1.\n4. Row 1: just '1', Row 2: '1 2', etc.\n5. This creates an incrementing number triangle." },
    { title: "Floyd's Triangle", category: "Pattern Programs", problemStatement: "Write a C program to print Floyd's Triangle — a triangle of consecutive natural numbers.", code: '#include <stdio.h>\n\nint main() {\n    int n = 5, num = 1;\n    printf("Floyd\'s Triangle:\\n");\n    for (int i = 1; i <= n; i++) {\n        for (int j = 1; j <= i; j++)\n            printf("%-4d", num++);\n        printf("\\n");\n    }\n    return 0;\n}', output: "Floyd's Triangle:\n1   \n2   3   \n4   5   6   \n7   8   9   10  \n11  12  13  14  15  ", explanation: "1. Use a separate counter 'num' starting at 1.\n2. Outer loop for rows, inner loop for columns.\n3. Print num and increment it after each print.\n4. %-4d left-aligns numbers in 4-character width.\n5. Row k has k numbers; total numbers = n*(n+1)/2." },

    // Array Programs
    { title: "Bubble Sort", category: "Array Programs", problemStatement: "Write a C program to sort an array using the Bubble Sort algorithm.", code: '#include <stdio.h>\n\nvoid bubbleSort(int arr[], int n) {\n    for (int i = 0; i < n-1; i++) {\n        for (int j = 0; j < n-i-1; j++) {\n            if (arr[j] > arr[j+1]) {\n                int temp = arr[j];\n                arr[j] = arr[j+1];\n                arr[j+1] = temp;\n            }\n        }\n    }\n}\n\nint main() {\n    int arr[] = {64, 34, 25, 12, 22, 11, 90};\n    int n = sizeof(arr) / sizeof(arr[0]);\n    printf("Before: ");\n    for (int i = 0; i < n; i++) printf("%d ", arr[i]);\n    bubbleSort(arr, n);\n    printf("\\nAfter:  ");\n    for (int i = 0; i < n; i++) printf("%d ", arr[i]);\n    printf("\\n");\n    return 0;\n}', output: "Before: 64 34 25 12 22 11 90 \nAfter:  11 12 22 25 34 64 90", explanation: "1. Outer loop makes n-1 passes through the array.\n2. Inner loop compares adjacent elements.\n3. If arr[j] > arr[j+1], swap them (bubble up).\n4. After each pass, the largest element 'bubbles' to its correct position.\n5. Reduce inner loop range by i since last i elements are already sorted." },
    { title: "Linear Search", category: "Array Programs", problemStatement: "Write a C program to perform linear search on an array.", code: '#include <stdio.h>\n\nint linearSearch(int arr[], int n, int target) {\n    for (int i = 0; i < n; i++) {\n        if (arr[i] == target) return i;\n    }\n    return -1;\n}\n\nint main() {\n    int arr[] = {10, 25, 3, 42, 17, 88, 56};\n    int n = sizeof(arr) / sizeof(arr[0]);\n    int target = 42;\n    \n    printf("Array: ");\n    for (int i = 0; i < n; i++) printf("%d ", arr[i]);\n    \n    int idx = linearSearch(arr, n, target);\n    if (idx != -1)\n        printf("\\nFound %d at index %d\\n", target, idx);\n    else\n        printf("\\n%d not found\\n", target);\n    return 0;\n}', output: "Array: 10 25 3 42 17 88 56 \nFound 42 at index 3", explanation: "1. linearSearch takes array, size, and target value.\n2. Iterate through each element.\n3. If arr[i] equals target, return index i.\n4. If loop completes without finding target, return -1.\n5. Time complexity: O(n) — checks every element in worst case." },
    { title: "Matrix Multiplication", category: "Array Programs", problemStatement: "Write a C program to multiply two 3×3 matrices.", code: '#include <stdio.h>\n\nvoid printMatrix(int m[][3], int rows, int cols) {\n    for (int i = 0; i < rows; i++) {\n        for (int j = 0; j < cols; j++)\n            printf("%4d", m[i][j]);\n        printf("\\n");\n    }\n}\n\nint main() {\n    int A[3][3] = {{1,2,3},{4,5,6},{7,8,9}};\n    int B[3][3] = {{9,8,7},{6,5,4},{3,2,1}};\n    int C[3][3] = {0};\n    \n    for (int i = 0; i < 3; i++)\n        for (int j = 0; j < 3; j++)\n            for (int k = 0; k < 3; k++)\n                C[i][j] += A[i][k] * B[k][j];\n    \n    printf("Matrix A:\\n"); printMatrix(A, 3, 3);\n    printf("Matrix B:\\n"); printMatrix(B, 3, 3);\n    printf("A x B:\\n"); printMatrix(C, 3, 3);\n    return 0;\n}', output: "Matrix A:\n   1   2   3\n   4   5   6\n   7   8   9\nMatrix B:\n   9   8   7\n   6   5   4\n   3   2   1\nA x B:\n  30  24  18\n  84  69  54\n 138 114  90", explanation: "1. Declare matrices A, B, and result C (initialized to 0).\n2. Three nested loops: i (rows of A), j (cols of B), k (shared dimension).\n3. C[i][j] = sum of A[i][k] * B[k][j] for all k.\n4. This is the standard matrix multiplication algorithm.\n5. Time complexity: O(n³) for n×n matrices." },

    // String Programs
    { title: "Palindrome Check", category: "String Programs", problemStatement: "Write a C program to check if a given string is a palindrome.", code: '#include <stdio.h>\n#include <string.h>\n\nint isPalindrome(char *str) {\n    int len = strlen(str);\n    for (int i = 0; i < len / 2; i++) {\n        if (str[i] != str[len - 1 - i])\n            return 0;\n    }\n    return 1;\n}\n\nint main() {\n    char words[][20] = {"racecar", "hello", "madam", "level", "world"};\n    int n = sizeof(words) / sizeof(words[0]);\n    \n    for (int i = 0; i < n; i++) {\n        printf("%-10s : %s\\n", words[i],\n               isPalindrome(words[i]) ? "Palindrome" : "Not a palindrome");\n    }\n    return 0;\n}', output: "racecar    : Palindrome\nhello      : Not a palindrome\nmadam      : Palindrome\nlevel      : Palindrome\nworld      : Not a palindrome", explanation: "1. isPalindrome compares characters from both ends.\n2. Start from index 0 and from index len-1-i.\n3. If any pair doesn't match, return 0 (false).\n4. Only need to check half the string (len/2).\n5. If all pairs match, it's a palindrome." },
    { title: "Count Vowels and Consonants", category: "String Programs", problemStatement: "Write a C program to count the number of vowels and consonants in a string.", code: '#include <stdio.h>\n#include <ctype.h>\n\nint main() {\n    char str[] = "Hello World, How are You?";\n    int vowels = 0, consonants = 0;\n    \n    for (int i = 0; str[i] != \'\\0\'; i++) {\n        char c = tolower(str[i]);\n        if (c >= \'a\' && c <= \'z\') {\n            if (c==\'a\'||c==\'e\'||c==\'i\'||c==\'o\'||c==\'u\')\n                vowels++;\n            else\n                consonants++;\n        }\n    }\n    printf("String: %s\\n", str);\n    printf("Vowels: %d\\n", vowels);\n    printf("Consonants: %d\\n", consonants);\n    return 0;\n}', output: "String: Hello World, How are You?\nVowels: 7\nConsonants: 11", explanation: "1. Iterate through each character of the string.\n2. Convert to lowercase with tolower() for easy comparison.\n3. Check if it's a letter (a-z after lowercasing).\n4. If it's a vowel (a,e,i,o,u), increment vowels.\n5. Otherwise it's a consonant, increment consonants." },
    { title: "String Reversal", category: "String Programs", problemStatement: "Write a C program to reverse a string without using library functions.", code: '#include <stdio.h>\n#include <string.h>\n\nvoid reverseString(char *str) {\n    int len = strlen(str);\n    int i = 0, j = len - 1;\n    while (i < j) {\n        char temp = str[i];\n        str[i] = str[j];\n        str[j] = temp;\n        i++; j--;\n    }\n}\n\nint main() {\n    char str1[] = "Hello, World!";\n    char str2[] = "C Programming";\n    \n    printf("Original: %s\\n", str1);\n    reverseString(str1);\n    printf("Reversed: %s\\n\\n", str1);\n    \n    printf("Original: %s\\n", str2);\n    reverseString(str2);\n    printf("Reversed: %s\\n", str2);\n    return 0;\n}', output: "Original: Hello, World!\nReversed: !dlroW ,olleH\n\nOriginal: C Programming\nReversed: gnimmargorP C", explanation: "1. Find string length using strlen().\n2. Use two pointers: i at start, j at end.\n3. Swap characters at i and j.\n4. Move i forward, j backward.\n5. Continue until i >= j (middle reached)." },

    // Pointer Programs
    { title: "Pointer Basics", category: "Pointer Programs", problemStatement: "Write a C program demonstrating pointer declaration, initialization, and dereferencing.", code: '#include <stdio.h>\n\nint main() {\n    int x = 10;\n    int *ptr = &x;\n    \n    printf("Value of x: %d\\n", x);\n    printf("Address of x: %p\\n", (void*)&x);\n    printf("Value of ptr: %p\\n", (void*)ptr);\n    printf("Value at ptr (*ptr): %d\\n\\n", *ptr);\n    \n    *ptr = 99;\n    printf("After *ptr = 99, x = %d\\n\\n", x);\n    \n    // Pointer to pointer\n    int **pptr = &ptr;\n    printf("**pptr = %d\\n", **pptr);\n    \n    return 0;\n}', output: "Value of x: 10\nAddress of x: 0x7ffee...\nValue of ptr: 0x7ffee...\nValue at ptr (*ptr): 10\n\nAfter *ptr = 99, x = 99\n\n**pptr = 99", explanation: "1. int *ptr declares a pointer to int.\n2. &x gets the memory address of x.\n3. *ptr dereferences the pointer to get value.\n4. Changing *ptr changes x directly.\n5. int **pptr is a pointer to pointer." },
    { title: "Dynamic Array with malloc", category: "Pointer Programs", problemStatement: "Write a C program to create a dynamic array using malloc and perform operations on it.", code: '#include <stdio.h>\n#include <stdlib.h>\n\nint main() {\n    int n;\n    printf("Enter array size: ");\n    scanf("%d", &n);\n    \n    int *arr = (int*)malloc(n * sizeof(int));\n    if (!arr) { printf("Memory allocation failed\\n"); return 1; }\n    \n    printf("Enter %d elements: ", n);\n    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\n    \n    int sum = 0;\n    for (int i = 0; i < n; i++) sum += arr[i];\n    \n    printf("Array: ");\n    for (int i = 0; i < n; i++) printf("%d ", arr[i]);\n    printf("\\nSum: %d\\nAverage: %.2f\\n", sum, (float)sum/n);\n    \n    free(arr);\n    return 0;\n}', output: "Enter array size: 5\nEnter 5 elements: 10 20 30 40 50\nArray: 10 20 30 40 50 \nSum: 150\nAverage: 30.00", explanation: "1. Allocate memory with malloc(n * sizeof(int)).\n2. Always check if malloc returned NULL.\n3. Use allocated memory just like a regular array.\n4. Calculate sum and average.\n5. Always free() when done to prevent memory leaks." },
    { title: "Linked List - Insert and Print", category: "Pointer Programs", problemStatement: "Write a C program to implement a singly linked list with insertion at the front and display.", code: '#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct Node {\n    int data;\n    struct Node *next;\n} Node;\n\nNode* insertFront(Node *head, int data) {\n    Node *newNode = (Node*)malloc(sizeof(Node));\n    newNode->data = data;\n    newNode->next = head;\n    return newNode;\n}\n\nvoid printList(Node *head) {\n    printf("List: ");\n    while (head != NULL) {\n        printf("%d -> ", head->data);\n        head = head->next;\n    }\n    printf("NULL\\n");\n}\n\nint main() {\n    Node *head = NULL;\n    int values[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; i++)\n        head = insertFront(head, values[i]);\n    printList(head);\n    printf("Linked list has nodes in reverse order\\n");\n    return 0;\n}', output: "List: 50 -> 40 -> 30 -> 20 -> 10 -> NULL\nLinked list has nodes in reverse order", explanation: "1. Define a Node struct with data and next pointer.\n2. insertFront creates a new node and links it before current head.\n3. Returns the new head pointer.\n4. printList traverses by following next pointers.\n5. Each node is dynamically allocated with malloc." },

    // File Handling Programs
    { title: "Copy File Contents", category: "File Handling Programs", problemStatement: "Write a C program to copy the contents of one file to another.", code: '#include <stdio.h>\n\nint main() {\n    FILE *src = fopen("source.txt", "r");\n    if (!src) { printf("Cannot open source file\\n"); return 1; }\n    \n    FILE *dest = fopen("dest.txt", "w");\n    if (!dest) { printf("Cannot open dest file\\n"); fclose(src); return 1; }\n    \n    int ch;\n    int count = 0;\n    while ((ch = fgetc(src)) != EOF) {\n        fputc(ch, dest);\n        count++;\n    }\n    \n    printf("Copied %d characters successfully.\\n", count);\n    fclose(src);\n    fclose(dest);\n    return 0;\n}', output: "Copied 47 characters successfully.", explanation: "1. Open source file in read mode ('r').\n2. Open destination file in write mode ('w').\n3. Read one character at a time with fgetc().\n4. fgetc returns EOF (-1) when end of file.\n5. Write each character to dest with fputc().\n6. Close both files when done." },
    { title: "Count Lines, Words, Characters", category: "File Handling Programs", problemStatement: "Write a C program to count the number of lines, words, and characters in a text file.", code: '#include <stdio.h>\n#include <ctype.h>\n\nint main() {\n    FILE *fp = fopen("sample.txt", "w");\n    fputs("Hello World\\nC Programming is fun\\nFile handling in C\\n", fp);\n    fclose(fp);\n    \n    fp = fopen("sample.txt", "r");\n    int lines = 0, words = 0, chars = 0;\n    int inWord = 0;\n    char ch;\n    \n    while ((ch = fgetc(fp)) != EOF) {\n        chars++;\n        if (ch == \'\\n\') lines++;\n        if (isspace(ch)) inWord = 0;\n        else if (!inWord) { inWord = 1; words++; }\n    }\n    fclose(fp);\n    \n    printf("Lines: %d\\nWords: %d\\nChars: %d\\n", lines, words, chars);\n    return 0;\n}', output: "Lines: 3\nWords: 9\nChars: 50", explanation: "1. First write sample content to a file.\n2. Reopen for reading.\n3. Count chars: increment for every character.\n4. Count lines: increment when newline '\\n' is seen.\n5. Count words: track state (inWord flag), increment when transitioning from space to non-space." },
  ];

  let programCount = 0;
  for (const prog of programData) {
    const [inserted] = await db.insert(programs).values(prog).onConflictDoNothing().returning({ id: programs.id });
    if (inserted) programCount++;
  }
  console.log(`Inserted ${programCount} programs`);
  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
