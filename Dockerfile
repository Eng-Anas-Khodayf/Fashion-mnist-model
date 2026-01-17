# Use a slim version of Python 3 as the base image
FROM python:3.9-slim

# Set the working directory in the container
WORKDIR /app

# Copy the requirements file into the working directory
COPY requirements.txt .

# Install the Python dependencies
RUN pip install --default-timeout=100 --no-cache-dir -r requirements.txt

# Copy the rest of the application code into the working directory
COPY . .

# Expose port 5001 for the Flask application
EXPOSE 5001

# Define the command to run the application
CMD ["python", "app.py"]
