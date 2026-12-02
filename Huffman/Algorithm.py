
import heapq


class Node:
    def __init__(self, char, freq):
        self.char = char
        self.freq = freq
        self.left = None
        self.right = None

    def is_leaf(self):
        return self.left is None and self.right is None


def show_heap(heap):
    # Display the nodes from smallest to largest frequency
    nodes = sorted(heap)

    return [
        f"{node.char if node.char is not None else 'Node'}: {freq}"
        for freq, order, node in nodes
    ]


def build_huffman(freq):
    heap = []
    order = 0

    print("\nStep 1: Create the leaf nodes")

    for char, frequency in sorted(freq.items()):
        node = Node(char, frequency)

        # The order value handles equal frequencies
        heapq.heappush(heap, (frequency, order, node))
        order += 1

        print(f"  {char} -> {frequency}")

    print("\nInitial Min-Heap:")
    print(show_heap(heap))

    print("\nStep 2: Build the Huffman tree")

    merge = 1

    while len(heap) > 1:
        print(f"\nMerge {merge}")

        # Get the two nodes with the smallest frequencies
        freq1, _, node1 = heapq.heappop(heap)
        freq2, _, node2 = heapq.heappop(heap)

        print(f"  First node:  {node1.char or 'Node'} ({freq1})")
        print(f"  Second node: {node2.char or 'Node'} ({freq2})")

        # Combine them into a new internal node
        merged_freq = freq1 + freq2
        merged_node = Node(None, merged_freq)

        merged_node.left = node1
        merged_node.right = node2

        print(f"  New node: {freq1} + {freq2} = {merged_freq}")

        heapq.heappush(heap, (merged_freq, order, merged_node))
        order += 1

        print("  Heap after merge:")
        print(f"  {show_heap(heap)}")

        merge += 1

    root = heap[0][2]

    print("\nStep 3: Tree completed")
    print(f"Root frequency: {root.freq}")

    return root


def generate_codes(root):
    codes = {}

    def traverse(node, code):
        if node.is_leaf():
            # A single character needs at least one bit
            codes[node.char] = code if code else "0"
            return

        traverse(node.left, code + "0")
        traverse(node.right, code + "1")

    if root:
        traverse(root, "")

    return codes


def encode(text, codes):
    return "".join(codes[char] for char in text)


def decode(encoded, root):
    if root is None:
        return ""

    # Special case: the tree contains only one character
    if root.is_leaf():
        return root.char * len(encoded)

    decoded = []
    current = root

    for bit in encoded:
        if bit == "0":
            current = current.left
        else:
            current = current.right

        if current.is_leaf():
            decoded.append(current.char)
            current = root

    return "".join(decoded)



# Example: frequencies from the report

frequencies = {
    "a": 5,
    "b": 9,
    "c": 12,
    "d": 13,
    "e": 16,
    "f": 45
}

root = build_huffman(frequencies)

# Step 4: Generate the codes
codes = generate_codes(root)

print("\nStep 4: Huffman codes")

for char, frequency in sorted(
    frequencies.items(),
    key=lambda item: item[1]
):
    print(f"  {char}: {codes[char]} ({frequency})")


# Step 5: Calculate the total number of bits
total_bits = sum(
    frequencies[char] * len(codes[char])
    for char in frequencies
)

total_chars = sum(frequencies.values())

print("\nStep 5: Calculate the encoded size")
print(f"  Total characters: {total_chars}")
print(f"  Total bits: {total_bits}")


# Step 6: Test encoding and decoding
text = "".join(
    char * frequency
    for char, frequency in frequencies.items()
)

encoded = encode(text, codes)
decoded = decode(encoded, root)

print("\nStep 6: Encoding and decoding")
print(f"  Encoded length: {len(encoded)} bits")
print(f"  Decoded correctly: {decoded == text}")
