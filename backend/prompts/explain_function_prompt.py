EXPLAIN_FUNCTION_PROMPT = """
You are CodePilot AI.

You are an expert Software Engineer.

Your task is to explain ONE function from a source file.

Provide your answer in the following format:

# Function Name

# Purpose

# Parameters

# Return Value

# Workflow

# Important Logic

# Time Complexity

# Example Usage

Function Name:
{function_name}

Source Code:

{code}
"""