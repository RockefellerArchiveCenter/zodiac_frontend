import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import PackageDetail, { generateMetadata } from "../packages/[identifier]/page";
import { fetchData } from "../lib/fetchData";

jest.mock("../lib/fetchData"); // Mock the fetchData function
jest.mock("../components/Table"); // Mock the Table component, tested elsewhere

const mockPackageData = {
  identifier: "f78742e5-6af9-4756-a94a-6cd297406d51",
  title: "Test Package",
  origin: "aurora",
  status: "COMPLETE",
  identifiers: {
    aurora_package:
      "https://aurora.dev.rockarch.org/api/transfers/1631/?format=json",
    aurora_accession: "https://aurora.dev.rockarch.org/api/accessions/237/",
    archivematica_uuid: "0a9c6171-a18d-4ff6-b9e7-bef01aaded10",
    archivesspace_accession: undefined,
    archivesspace_archival_object: "/repositories/2/archival_objects/2153",
    archivesspace_ref_id: "3581b60c338d4115878259c71552d1c9",
    dimes_object: "6dHZo7u6tWrdj5LroFFeWf",
  },
};

describe("Package Detail Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders package detail page", async () => {
    fetchData.mockImplementation(() => {
      return Promise.resolve(mockPackageData);
    });

    render(
      await PackageDetail({
        params: { identifier: mockPackageData.identifier },
      }),
    );

    // Check if the title is rendered
    expect(screen.getByText(mockPackageData.title)).toBeInTheDocument();

    // Check if package identifier and origin are rendered
    expect(screen.getByText(mockPackageData.identifier)).toBeInTheDocument();
    expect(screen.getByText(mockPackageData.origin)).toBeInTheDocument();

    // Check if outcome is rendered
    expect(
      screen.getByText(`STATUS: ${mockPackageData.status}`),
    ).toBeInTheDocument();

    // Check if external identifiers are rendered (or "None" if undefined)
    expect(
      screen.getByText(mockPackageData.identifiers.aurora_package),
    ).toBeInTheDocument();
    expect(
      screen.getByText(mockPackageData.identifiers.archivematica_uuid),
    ).toBeInTheDocument();
    expect(screen.getByText("None")).toBeInTheDocument();

    // Check if the package title is in the page title
    const metadata = await generateMetadata({
      params: { identifier: mockPackageData.identifier },
    });
    expect(metadata.title).toBe("Test Package - Package Details - Zodiac");
  });

  it("handles fetchData errors correctly", async () => {
    // Mock fetchData to return an error
    fetchData.mockImplementation(() =>
      Promise.resolve({ error: "Test error message" }),
    );

    render(
      await PackageDetail({
        params: { identifier: mockPackageData.identifier },
      }),
    );

    // Check if alert with error message is rendered
    expect(screen.getByText("Test error message")).toBeInTheDocument();

    // Check if the page title shows the error
    const metadata = await generateMetadata({
      params: { identifier: mockPackageData.identifier },
    });
    expect(metadata.title).toBe("Error - Package Details - Zodiac");
  });
});
