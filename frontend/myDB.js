import { MongoClient } from "mongodb";

const dbUrl = "mongodb://127.0.0.1:27017";
const dbName = "EmployeeDB";
const empCollectionName = "Employees";

let client;
let empCollection;

async function setup() {
  try {
    if (!client) {
      client = await MongoClient.connect(dbUrl);
      console.log("Connected successfully to MongoDB");
    }
    const empDb = client.db(dbName);
    empCollection = empDb.collection(empCollectionName);
    console.log("Database setup complete");
  } catch (err) {
    console.error("Setup error:", err);
  }
}

export async function addEmployee(empId, name, salary) {
  await setup();
  console.log("Adding new employee document...");
  const result = await empCollection.insertOne({ empId, name, salary });
  console.log("Insert result:", result.insertedId);
  return result;
}

export async function getEmployees() {
  await setup();
  console.log("Fetching employee data...");
  const employees = await empCollection.find().toArray();
  console.log("Employees:", employees);
  return employees;
}

export async function updateEmployee(empId, newSalary) {
  await setup();
  console.log(`Updating employee ${empId} salary...`);
  const result = await empCollection.updateOne(
    { empId },
    { $set: { salary: newSalary } }
  );
  console.log("Update result:", result.modifiedCount);
  return result;
}

export async function deleteEmployee(empId) {
  await setup();
  console.log(`Deleting employee ${empId}...`);
  const result = await empCollection.deleteOne({ empId });
  console.log("Delete result:", result.deletedCount);
  return result;
}

export async function closeConnection() {
  if (client) {
    await client.close();
    console.log("Connection closed");
  }
}