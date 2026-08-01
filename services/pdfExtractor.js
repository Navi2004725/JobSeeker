// services/pdfExtractor.js

import fs from "fs";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

/**
 * ---------------------------------------------------
 * Configuration
 * ---------------------------------------------------
 */

const ROW_THRESHOLD = 4;
const COLUMN_GAP = 80;
const WRAP_THRESHOLD = 8;

/**
 * ---------------------------------------------------
 * Extract every text item from a page
 * ---------------------------------------------------
 */

async function extractPageItems(page) {

    const content = await page.getTextContent();

    return content.items.map(item => ({

        text: String(item.str ?? "").trim(),

        x: item.transform[4],

        y: item.transform[5],

        width: item.width,

        height: item.height,

        fontName: item.fontName

    }))
        .filter(item => item.text.length);

}

/**
 * ---------------------------------------------------
 * Group items into rows
 * ---------------------------------------------------
 */

function groupIntoRows(items) {

    const sorted = [...items].sort((a, b) => {

        if (Math.abs(a.y - b.y) < ROW_THRESHOLD) {

            return a.x - b.x;

        }

        return b.y - a.y;

    });

    const rows = [];

    let current = [];

    let currentY = null;

    for (const item of sorted) {

        if (currentY === null) {

            currentY = item.y;

        }

        if (Math.abs(item.y - currentY) > ROW_THRESHOLD) {

            rows.push(current);

            current = [];

            currentY = item.y;

        }

        current.push(item);

    }

    if (current.length) {

        rows.push(current);

    }

    return rows;

}

/**
 * ---------------------------------------------------
 * Sort every row left → right
 * ---------------------------------------------------
 */

function sortRows(rows) {

    return rows.map(row =>

        row.sort((a, b) => a.x - b.x)

    );

}

/**
 * ---------------------------------------------------
 * Detect if page has two columns
 * ---------------------------------------------------
 */

function detectColumns(rows) {

    let allItems = [];

    rows.forEach(row => {
        allItems.push(...row);
    });

    if (!allItems.length) {
        return { twoColumns: false };
    }

    const xs = allItems.map(i => i.x);

    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);

    const middle = (minX + maxX) / 2;

    const left = allItems.filter(i => i.x < middle);
    const right = allItems.filter(i => i.x >= middle);

    // If one side is almost empty, assume single column
    if (
        left.length < allItems.length * 0.20 ||
        right.length < allItems.length * 0.20
    ) {
        return {
            twoColumns: false,
            splitX: middle
        };
    }

    return {
        twoColumns: true,
        splitX: middle
    };

}

/**
 * ---------------------------------------------------
 * Convert rows into text
 * ---------------------------------------------------
 */

function rowsToText(rows) {

    return rows
        .map(row =>
            row
                .sort((a, b) => a.x - b.x)
                .map(i => i.text)
                .join(" ")
        )
        .join("\n");

}

/**
 * ---------------------------------------------------
 * Read page in human order
 * ---------------------------------------------------
 */

function reconstructPage(rows) {
    const blocks = [];
    let currentBlock = null;

    for (const row of rows) {
        let splitIndex = -1;
        for (let i = 0; i < row.length - 1; i++) {
            const itemA = row[i];
            const itemB = row[i + 1];
            const gap = itemB.x - (itemA.x + itemA.width);
            if (gap > COLUMN_GAP) {
                splitIndex = i + 1;
                break;
            }
        }

        if (splitIndex !== -1) {
            const left = row.slice(0, splitIndex);
            const right = row.slice(splitIndex);
            
            if (currentBlock && currentBlock.type === "two-column") {
                currentBlock.leftRows.push(left);
                currentBlock.rightRows.push(right);
            } else {
                if (currentBlock) {
                    blocks.push(currentBlock);
                }
                currentBlock = {
                    type: "two-column",
                    leftRows: [left],
                    rightRows: [right]
                };
            }
        } else {
            if (currentBlock) {
                blocks.push(currentBlock);
                currentBlock = null;
            }
            blocks.push({
                type: "full-width",
                row: row
            });
        }
    }

    if (currentBlock) {
        blocks.push(currentBlock);
    }

    const blockTexts = [];
    for (const block of blocks) {
        if (block.type === "full-width") {
            blockTexts.push(rowsToText([block.row]));
        } else {
            const leftText = rowsToText(block.leftRows);
            const rightText = rowsToText(block.rightRows);
            blockTexts.push(leftText + "\n" + rightText);
        }
    }

    return blockTexts.join("\n");
}

/**
 * ---------------------------------------------------
 * Merge wrapped lines
 * ---------------------------------------------------
 */

function mergeWrappedLines(text) {

    const output = [];

    const lines = text
        .split("\n")
        .map(line => line.trim())
        .filter(Boolean);

    for (const line of lines) {

        if (!output.length) {

            output.push(line);

            continue;

        }

        const previous = output[output.length - 1];

        // Continue sentence
        if (
            !/[.!?:]$/.test(previous) &&
            /^[a-z0-9,(]/i.test(line)
        ) {

            output[output.length - 1] =
                previous + " " + line;

            continue;

        }

        output.push(line);

    }

    return output.join("\n");

}

/**
 * ---------------------------------------------------
 * Clean extracted text
 * ---------------------------------------------------
 */

function cleanText(text) {

    return text

        // Remove multiple spaces
        .replace(/[ \t]+/g, " ")

        // Remove excessive blank lines
        .replace(/\n{3,}/g, "\n\n")

        // Remove spaces before punctuation
        .replace(/\s+([.,;:!?])/g, "$1")

        .trim();

}

/**
 * ---------------------------------------------------
 * Extract text from PDF
 * ---------------------------------------------------
 */

export async function extractPDFText(pdfPath) {
    const data = new Uint8Array(
        fs.readFileSync(pdfPath)
    );

    const pdf = await pdfjsLib.getDocument({
        data,
    }).promise;

    let documentText = "";

    for (
        let pageNumber = 1;
        pageNumber <= pdf.numPages;
        pageNumber++
    ) {

        const page = await pdf.getPage(pageNumber);

        // Step 1
        const items =
            await extractPageItems(page);

        // Step 2
        const rows =
            groupIntoRows(items);

        // Step 3
        const sortedRows =
            sortRows(rows);

        // Step 4
        let pageText =
            reconstructPage(sortedRows);

        // Step 5: (Skip mergeWrappedLines to preserve formatting)


        // Step 6
        pageText =
            cleanText(pageText);

        documentText +=
            pageText + "\n\n";

    }

    return documentText.trim();

}
