/* content-engine.js — Generates full educational content for every DSA topic */

window.ContentEngine = (function(){

  /* ── Python syntax highlighter (no deps) ── */
  function highlightPython(code){
    const keywords = /\b(def|class|return|if|elif|else|for|while|in|not|and|or|import|from|as|pass|break|continue|try|except|finally|with|lambda|yield|global|nonlocal|raise|True|False|None|is|del)\b/g;
    const builtins = /\b(len|range|print|input|int|str|list|dict|set|tuple|min|max|sum|sorted|enumerate|zip|map|filter|append|pop|insert|remove|index|count|extend|update|items|keys|values|abs|round|type|isinstance|reversed|any|all|open|super|__init__|self)\b/g;
    const comments = /(#.*)/g;
    const strings  = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|"""[\s\S]*?"""|'''[\s\S]*?''')/g;
    const numbers  = /\b(\d+\.?\d*)\b/g;
    const funcs    = /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*(?=\()/g;
    const classes  = /\b([A-Z][a-zA-Z0-9_]*)\b/g;

    let h = code
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

    // Order matters — strings/comments first
    const placeholders = [];
    function protect(re, cls){
      h = h.replace(re, m => {
        placeholders.push(`<span class="${cls}">${m}</span>`);
        return `\x00${placeholders.length-1}\x00`;
      });
    }
    protect(strings,'st');
    protect(comments,'cm');
    h = h.replace(keywords, m=>`<span class="kw">${m}</span>`);
    h = h.replace(classes,  m=>`<span class="cls">${m}</span>`);
    h = h.replace(funcs,    (_,g1)=>`<span class="fn">${g1}</span>(`);
    h = h.replace(builtins, m=>`<span class="bi">${m}</span>`);
    h = h.replace(numbers,  m=>`<span class="nm">${m}</span>`);
    h = h.replace(/\x00(\d+)\x00/g, (_,i)=>placeholders[+i]);
    return h;
  }

  /* ── Code block builder ── */
  function codeBlock(code, lang='python'){
    const highlighted = lang==='python' ? highlightPython(code) : code;
    return `<div class="code-block-wrap">
  <div class="code-block-header">
    <span class="code-lang">${lang}</span>
    <button class="copy-btn" onclick="ContentEngine.copyCode(this)">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
      Copy
    </button>
  </div>
  <pre><code>${highlighted}</code></pre>
</div>`;
  }

  /* ── Complexity table ── */
  function complexityTable(rows){
    let html = `<div class="complexity-table-wrap"><table class="complexity-table">
      <thead><tr><th>Operation</th><th>Best</th><th>Average</th><th>Worst</th><th>Space</th></tr></thead><tbody>`;
    rows.forEach(r=>{
      html += `<tr>
        <td>${r[0]}</td>
        <td class="c-green">${r[1]}</td>
        <td class="c-yellow">${r[2]}</td>
        <td class="c-red">${r[3]}</td>
        <td>${r[4]}</td>
      </tr>`;
    });
    return html + '</tbody></table></div>';
  }

  /* ── Interview question builder ── */
  function iqCard(diff, q, hint, approach){
    return `<div class="iq-card">
  <div class="iq-header" onclick="this.parentElement.classList.toggle('open')">
    <span class="iq-diff diff-${diff}">${diff}</span>
    <span class="iq-q">${q}</span>
    <span class="iq-arrow">▼</span>
  </div>
  <div class="iq-body">
    <div class="iq-hint"><strong>Hint:</strong> ${hint}</div>
    <div class="iq-approach">${approach}</div>
  </div>
</div>`;
  }

  /* ================================================================
     THE BIG CONTENT MAP — covers every topic in the syllabus
     Each entry: { theory, analogy, usecase, complexity (table rows),
                   code, questions[], viz (optional key) }
     ================================================================ */

  const CONTENT = {};

  /* Helper to register */
  function reg(title, obj){ CONTENT[title.toLowerCase()] = obj; }

  /* ─────────────────────────────────────────── CHAPTER 1 ── */
  reg("What is a Data Structure", {
    theory: `A <strong>data structure</strong> is a specialised format for organising, processing, retrieving, and storing data so that it can be accessed and modified efficiently. Think of it as the blueprint that dictates how data elements are arranged in memory and how operations like insertion, deletion, and search are performed. Data structures are the backbone of every algorithm — choosing the wrong structure for a problem can turn a fast solution into a painfully slow one.<br><br>
Data structures are broadly categorised into <strong>primitive</strong> (int, float, char, bool) and <strong>non-primitive</strong> types. Non-primitive structures include <strong>linear</strong> structures (arrays, linked lists, stacks, queues) and <strong>non-linear</strong> structures (trees, graphs). Each type has trade-offs in time complexity, space usage, and ease of implementation.<br><br>
When you open a contact list on your phone, the data is likely stored in a <strong>hash map</strong> for O(1) lookup. When a browser manages tab history (back/forward), it uses a <strong>stack</strong>. Real-time navigation apps use <strong>graphs</strong> with shortest-path algorithms. Understanding data structures means understanding <em>why</em> these systems perform the way they do.`,
    analogy: `Think of data structures as different types of physical storage systems. An <strong>array</strong> is like a row of numbered lockers — you can jump to locker #42 instantly, but inserting a new locker in the middle requires shifting everything. A <strong>linked list</strong> is like a chain of sticky notes, each pointing to the next — easy to insert anywhere, but you must read from the beginning to find item #42.`,
    usecase: `<strong>Database indexes</strong> use B-Trees for fast lookups. <strong>Browser history</strong> uses stacks. <strong>Autocomplete</strong> uses Tries. <strong>Social networks</strong> model relationships as graphs. <strong>Memory management</strong> in OS uses heaps and free-lists.`,
    complexity: [
      ["Array Access","O(1)","O(1)","O(1)","O(n)"],
      ["Linked List Search","O(1)","O(n)","O(n)","O(n)"],
      ["Hash Map Lookup","O(1)","O(1)","O(n)","O(n)"],
      ["BST Search","O(1)","O(log n)","O(n)","O(n)"]
    ],
    code: `# Data structure examples in Python

# 1. Array (Python list)
arr = [10, 20, 30, 40, 50]
print("Element at index 2:", arr[2])  # O(1) access

# 2. Linked List node
class Node:
    def __init__(self, data):
        self.data = data
        self.next = None  # pointer to next node

# 3. Stack using list
stack = []
stack.append(1)   # push  O(1)
stack.append(2)
stack.pop()       # pop   O(1)
print("Stack:", stack)

# 4. Queue using deque
from collections import deque
q = deque()
q.append(1)       # enqueue  O(1)
q.popleft()       # dequeue  O(1)

# 5. Dictionary (Hash Map)
phone_book = {"Alice": "555-1234", "Bob": "555-5678"}
print(phone_book["Alice"])  # O(1) average lookup`,
    questions: [
      { d:"easy", q:"What is the difference between an array and a linked list?",
        hint:"Think about memory layout and access patterns.",
        approach:"Array stores elements in contiguous memory — O(1) random access but O(n) insertion at arbitrary positions. Linked list stores elements in scattered memory with pointers — O(n) search but O(1) insertion if pointer is already known." },
      { d:"medium", q:"When would you choose a hash map over a BST for a dictionary implementation?",
        hint:"Consider average vs worst-case complexity and ordering requirements.",
        approach:"Hash map offers O(1) average lookup/insert but unordered and O(n) worst case (collisions). BST offers O(log n) guaranteed for balanced trees and keeps keys sorted. Choose hash map for speed; BST when order matters or worst-case guarantees needed." }
    ],
    viz: "ds_overview"
  });

  reg("Big O Notation", {
    theory: `<strong>Big O Notation</strong> is the mathematical language we use to describe how an algorithm's time or space requirements grow as the input size <em>n</em> increases. It focuses on the <em>dominant term</em> and ignores constants, giving us a machine-independent, high-level understanding of algorithm efficiency.<br><br>
Common Big O classes in order from fastest to slowest: <strong>O(1)</strong> constant, <strong>O(log n)</strong> logarithmic, <strong>O(n)</strong> linear, <strong>O(n log n)</strong> linearithmic, <strong>O(n²)</strong> quadratic, <strong>O(2ⁿ)</strong> exponential, <strong>O(n!)</strong> factorial.<br><br>
To determine the Big O of code: count the <em>most expensive operation</em> in the worst case, ignoring constant factors and lower-order terms. A nested loop over n elements is typically O(n²). A binary search halving the input each step is O(log n).`,
    analogy: `Imagine you're looking for a word in a dictionary. <strong>O(1)</strong> would be if you magically knew the page. <strong>O(log n)</strong> is opening to the middle, deciding left or right, and repeating. <strong>O(n)</strong> is reading every word from page 1. <strong>O(n²)</strong> is reading every word and for each word, checking every other word.`,
    usecase: `Every engineering decision from database query optimisation to frontend rendering uses Big O to evaluate trade-offs. Knowing that a HashMap gives O(1) vs a List's O(n) for search is why databases index their data.`,
    complexity: [
      ["O(1)","–","Constant","Constant","–"],
      ["O(log n)","–","Logarithmic","Logarithmic","–"],
      ["O(n)","–","Linear","Linear","–"],
      ["O(n log n)","–","Linearithmic","Linearithmic","–"],
      ["O(n²)","–","Quadratic","Quadratic","–"]
    ],
    code: `# Big O examples

# O(1) — constant time
def get_first(arr):
    return arr[0]

# O(n) — linear time
def find_max(arr):
    max_val = arr[0]
    for x in arr:          # runs n times
        if x > max_val:
            max_val = x
    return max_val

# O(n log n) — merge sort style
def sum_halves(arr):
    n = len(arr)
    if n <= 1:
        return sum(arr)
    # each recursion halves n  => log n levels
    # each level does O(n) work
    mid = n // 2
    return sum_halves(arr[:mid]) + sum_halves(arr[mid:])

# O(n^2) — nested loops
def has_duplicate(arr):
    for i in range(len(arr)):
        for j in range(i+1, len(arr)):  # ~n^2/2 comparisons
            if arr[i] == arr[j]:
                return True
    return False

# O(log n) — binary search
def binary_search(arr, target):
    lo, hi = 0, len(arr)-1
    while lo <= hi:
        mid = (lo+hi)//2
        if arr[mid] == target: return mid
        elif arr[mid] < target: lo = mid+1
        else: hi = mid-1
    return -1`,
    questions: [
      { d:"easy", q:"What is the time complexity of accessing an element in an array by index?",
        hint:"Think about how arrays are stored in memory.",
        approach:"O(1). Arrays are stored in contiguous memory. Given base address and element size, any index can be computed as base + index×size in a single arithmetic operation." },
      { d:"medium", q:"What is the time complexity of the following code: for i in range(n): for j in range(i, n)?",
        hint:"Count the total number of inner loop iterations.",
        approach:"The inner loop runs n, n-1, n-2, … 1 times. Total = n(n+1)/2 ≈ n²/2. Dropping constants → O(n²)." }
    ],
    viz: "big_o_graph"
  });

  /* ─────────────────────────────────────────── ARRAYS ── */
  reg("Static Array", {
    theory: `A <strong>static array</strong> is a fixed-size, contiguous block of memory where each element occupies the same amount of space and is accessible via an index computed as <code>base_address + index × element_size</code>. The size must be declared at creation and cannot change during runtime.<br><br>
Because elements are stored sequentially in memory, the CPU cache benefits enormously from <strong>spatial locality</strong> — when you read element <code>i</code>, the hardware automatically pre-fetches elements <code>i+1, i+2, …</code> into the CPU cache line, making sequential traversal extremely fast in practice, often faster than the theoretical O(n) suggests for large data.<br><br>
<strong>Trade-offs:</strong> Random access is O(1) — the fastest possible. However, inserting at position <em>k</em> requires shifting all elements from k to end one position right, giving O(n) insert/delete. If the array is full, you must allocate a larger array and copy all elements, which is also O(n). Static arrays shine when the size is known ahead of time and random access dominates.`,
    analogy: `A static array is like a cinema seat row with reserved, numbered seats. You can instantly find seat 47 (O(1)), but if someone needs to sit between seat 23 and 24, every person from seat 24 onwards must shift one seat right (O(n)).`,
    usecase: `Pixel buffers in graphics engines, lookup tables in cryptography, fixed-size buffers in embedded systems, and matrix representations in scientific computing all use static arrays for maximum memory efficiency and cache performance.`,
    complexity: [
      ["Access by Index","O(1)","O(1)","O(1)","O(n)"],
      ["Search (unsorted)","O(1)","O(n)","O(n)","O(1)"],
      ["Search (sorted)","O(1)","O(log n)","O(log n)","O(1)"],
      ["Insert at end","O(1)","O(1)","O(1)","O(1)"],
      ["Insert at position","O(1)","O(n)","O(n)","O(1)"],
      ["Delete","O(1)","O(n)","O(n)","O(1)"]
    ],
    code: `# Static Array operations in Python
# Python lists are dynamic, but we simulate fixed-size arrays

class StaticArray:
    def __init__(self, size):
        self.data = [None] * size  # allocate fixed block
        self.size = size

    def get(self, index):
        """O(1) - direct index access"""
        if 0 <= index < self.size:
            return self.data[index]
        raise IndexError("Index out of bounds")

    def set(self, index, value):
        """O(1) - direct index write"""
        if 0 <= index < self.size:
            self.data[index] = value
        else:
            raise IndexError("Index out of bounds")

    def insert_at(self, index, value):
        """O(n) - shift elements to make room"""
        if index < 0 or index >= self.size:
            raise IndexError("Index out of bounds")
        # shift right from the end
        for i in range(self.size - 1, index, -1):
            self.data[i] = self.data[i-1]
        self.data[index] = value

    def delete_at(self, index):
        """O(n) - shift elements to fill gap"""
        for i in range(index, self.size - 1):
            self.data[i] = self.data[i+1]
        self.data[self.size-1] = None

    def search(self, value):
        """O(n) - linear search"""
        for i in range(self.size):
            if self.data[i] == value:
                return i
        return -1

    def __repr__(self):
        return str(self.data)


# --- Usage ---
arr = StaticArray(6)
for i, v in enumerate([10, 20, 30, 40, 50, 60]):
    arr.set(i, v)

print("Array:", arr)           # [10, 20, 30, 40, 50, 60]
print("Get index 2:", arr.get(2))  # 30
arr.insert_at(2, 99)
print("After insert at 2:", arr)   # [10, 20, 99, 30, 40, 50]
arr.delete_at(2)
print("After delete at 2:", arr)   # [10, 20, 30, 40, 50, None]`,
    questions: [
      { d:"easy", q:"Find the maximum element in an array.",
        hint:"Single pass through the array maintaining a running maximum.",
        approach:"Initialize max_val = arr[0]. Iterate i from 1 to n-1; update max_val = max(max_val, arr[i]). Time O(n), Space O(1)." },
      { d:"medium", q:"Rotate an array to the right by k positions in O(1) space.",
        hint:"Three reversal trick.",
        approach:"Reverse entire array. Reverse first k elements. Reverse remaining n-k elements. Each reversal is O(n), total O(n) time O(1) space." },
      { d:"hard", q:"Find the minimum number of operations to make all array elements equal where one operation increments or decrements an element by 1.",
        hint:"The optimal target value is the median, not the mean.",
        approach:"Sort the array. The optimal meeting point that minimises total distance is the median. Sum of |arr[i] - median| for all i. Time O(n log n) for sort, O(n) for the sum." }
    ],
    viz: "array_viz"
  });

  reg("Prefix Sum", {
    theory: `<strong>Prefix Sum</strong> (also called cumulative sum or scan) is a preprocessing technique that allows answering <em>range sum queries</em> in O(1) time after O(n) preprocessing. Given an array <code>A</code>, the prefix sum array <code>P</code> is defined as <code>P[i] = A[0] + A[1] + … + A[i]</code>.<br><br>
To answer "what is the sum of elements from index l to r?", you compute <code>P[r] - P[l-1]</code>. Without prefix sums, each query would take O(r−l+1) time. With prefix sums, it's always O(1) regardless of range size.<br><br>
<strong>2D Prefix Sums</strong> extend this to matrices, enabling O(1) sub-rectangle sum queries after O(n²) preprocessing. This technique is used in image processing (summed area tables) for fast feature detection in computer vision.`,
    analogy: `Imagine a long receipt with item prices. Instead of adding up items 10 through 50 every time someone asks, you pre-compute running totals as you scan the receipt once. Then any range query becomes: total_up_to_50 − total_up_to_9.`,
    usecase: `Query optimization in databases, image processing (integral images for Haar features), competitive programming range queries, financial cumulative returns, rainfall totals over date ranges.`,
    complexity: [
      ["Build Prefix Sum Array","O(n)","O(n)","O(n)","O(n)"],
      ["Range Sum Query","O(1)","O(1)","O(1)","O(1)"],
      ["2D Prefix Build","O(n²)","O(n²)","O(n²)","O(n²)"],
      ["2D Range Query","O(1)","O(1)","O(1)","O(1)"]
    ],
    code: `# Prefix Sum — 1D and 2D implementations

class PrefixSum1D:
    def __init__(self, arr):
        n = len(arr)
        self.prefix = [0] * (n + 1)
        for i in range(n):
            self.prefix[i+1] = self.prefix[i] + arr[i]

    def query(self, l, r):
        """Sum of arr[l..r] inclusive — O(1)"""
        return self.prefix[r+1] - self.prefix[l]


class PrefixSum2D:
    def __init__(self, matrix):
        if not matrix: return
        rows, cols = len(matrix), len(matrix[0])
        self.P = [[0]*(cols+1) for _ in range(rows+1)]
        for r in range(1, rows+1):
            for c in range(1, cols+1):
                self.P[r][c] = (matrix[r-1][c-1]
                    + self.P[r-1][c]
                    + self.P[r][c-1]
                    - self.P[r-1][c-1])

    def query(self, r1, c1, r2, c2):
        """Sum of rectangle (r1,c1) to (r2,c2) — O(1)"""
        return (self.P[r2+1][c2+1]
              - self.P[r1][c2+1]
              - self.P[r2+1][c1]
              + self.P[r1][c1])


# --- Examples ---
arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
ps = PrefixSum1D(arr)
print("Sum [2..6]:", ps.query(2, 6))   # 3+4+5+6+7 = 25
print("Sum [0..9]:", ps.query(0, 9))   # 55

matrix = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
]
ps2 = PrefixSum2D(matrix)
print("Rect (0,0)-(1,1):", ps2.query(0,0,1,1))  # 1+2+4+5 = 12
print("Rect (1,1)-(2,2):", ps2.query(1,1,2,2))  # 5+6+8+9 = 28`,
    questions: [
      { d:"easy", q:"Find the number of subarrays with sum equal to k.",
        hint:"Use a hash map storing prefix sum frequencies.",
        approach:"Maintain running sum and a count map. For each index i, if prefix[i] - k exists in the map, add its count to answer. Time O(n), Space O(n)." },
      { d:"medium", q:"Maximum sum subarray of size exactly k.",
        hint:"Use prefix sums or sliding window of fixed size k.",
        approach:"With prefix sums: max(prefix[i] - prefix[i-k]) for i from k to n. Or use sliding window: maintain window sum, slide right adding new element and removing leftmost. Both O(n)." },
      { d:"hard", q:"Count subarrays where XOR equals k (replace sum with XOR).",
        hint:"XOR has the inverse property: a XOR a = 0. Use prefix XOR with hash map.",
        approach:"Same idea as sum: maintain prefix XOR array. For each position i, count how many j < i satisfy prefix_xor[i] XOR prefix_xor[j] = k, i.e., prefix_xor[j] = prefix_xor[i] XOR k." }
    ],
    viz: "prefix_sum_viz"
  });

  reg("Kadane's Algorithm", {
    theory: `<strong>Kadane's Algorithm</strong> solves the <em>Maximum Subarray Sum</em> problem in O(n) time and O(1) space — an incredible result given the naive O(n³) brute force. The key insight is a beautiful dynamic programming observation: the maximum subarray ending at position <em>i</em> is either:<br>
1. The current element alone (start fresh), or<br>
2. The maximum subarray ending at <em>i−1</em> extended by the current element.<br><br>
Formally: <code>max_ending_here = max(arr[i], max_ending_here + arr[i])</code><br><br>
This works because if the best subarray ending at <em>i−1</em> has a negative sum, it's better to start fresh at <em>i</em>. The global answer is the maximum <code>max_ending_here</code> ever seen.<br><br>
The algorithm was published by Jay Kadane in 1984 and remains one of the most elegant examples of DP reducing to O(n).`,
    analogy: `Imagine you're a stock trader and arr[i] is the profit/loss on day i. You want the best consecutive-day window. Kadane's rule: keep riding the current streak as long as it's profitable; if your total goes negative, close out and start fresh tomorrow.`,
    usecase: `Image recognition (max-sum sub-rectangle), signal processing (finding the period with highest energy), financial analysis (best trading window), 2D version used in computer vision.`,
    complexity: [
      ["Kadane's (1D)","O(n)","O(n)","O(n)","O(1)"],
      ["Brute Force","O(n)","O(n²)","O(n³)","O(1)"],
      ["DP table (same)","O(n)","O(n)","O(n)","O(n)"],
      ["2D Kadane","O(n³)","O(n³)","O(n³)","O(n)"]
    ],
    code: `# Kadane's Algorithm — max subarray sum

def kadane(arr):
    """
    Returns (max_sum, start_index, end_index)
    Time: O(n) | Space: O(1)
    """
    max_sum = arr[0]
    curr_sum = arr[0]
    start = end = temp_start = 0

    for i in range(1, len(arr)):
        if curr_sum + arr[i] < arr[i]:
            # starting fresh is better
            curr_sum = arr[i]
            temp_start = i
        else:
            curr_sum += arr[i]

        if curr_sum > max_sum:
            max_sum = curr_sum
            start = temp_start
            end = i

    return max_sum, start, end


def kadane_circular(arr):
    """
    Max subarray sum in a circular array.
    Key insight: max circular = total_sum - min_subarray_sum
    """
    def min_subarray_sum(a):
        min_s = curr = a[0]
        for x in a[1:]:
            curr = min(x, curr + x)
            min_s = min(min_s, curr)
        return min_s

    total = sum(arr)
    normal_max = kadane(arr)[0]
    circular_max = total - min_subarray_sum(arr)

    # If all elements negative, circular wraps entire array
    if circular_max == 0:
        return normal_max
    return max(normal_max, circular_max)


# --- Tests ---
arr1 = [-2, 1, -3, 4, -1, 2, 1, -5, 4]
ms, s, e = kadane(arr1)
print(f"Max sum: {ms}, subarray: {arr1[s:e+1]}")  # 6, [4,-1,2,1]

arr2 = [5, -3, 5]
print("Circular max:", kadane_circular(arr2))  # 10`,
    questions: [
      { d:"easy", q:"Find the maximum subarray sum (Leetcode #53).",
        hint:"Apply Kadane's directly.",
        approach:"Run Kadane's: curr = max(arr[i], curr+arr[i]), ans = max(ans, curr). Time O(n) Space O(1)." },
      { d:"medium", q:"Maximum Product Subarray.",
        hint:"Track both max and min products (negatives can flip sign).",
        approach:"Maintain curr_max and curr_min. At each element: new_max = max(arr[i], curr_max*arr[i], curr_min*arr[i]). Update both. Global max tracks best. O(n) time O(1) space." },
      { d:"hard", q:"Maximum sum rectangle in a 2D matrix.",
        hint:"Fix top and bottom rows, reduce to 1D Kadane.",
        approach:"For every pair of top row r1 and bottom row r2, collapse columns to 1D array (sum of column elements between r1 and r2), then apply Kadane. O(n²×m) time where n=rows, m=cols." }
    ],
    viz: "kadane_viz"
  });

  /* ─────────────────────────────────────────── LINKED LIST ── */
  reg("Singly Linked List", {
    theory: `A <strong>singly linked list</strong> is a dynamic data structure where each element (node) stores a <em>value</em> and a <em>pointer</em> to the next node. Unlike arrays, nodes are not stored in contiguous memory — they can be scattered anywhere in the heap, connected only by pointers.<br><br>
This structure excels at O(1) insertion/deletion at the <strong>head</strong> (or any position where you already hold the pointer), making it ideal for prepend-heavy workloads. The trade-off: random access is O(n) since you must traverse from the head.<br><br>
<strong>Memory structure:</strong> Each node contains <code>data</code> and <code>next</code>. The list tracks a <code>head</code> pointer. The last node's <code>next</code> is <code>None</code> (null pointer).<br><br>
Key operations: traverse, insert at head/tail/position, delete by value or position, reverse the list, find middle using fast/slow pointers.`,
    analogy: `A singly linked list is like a scavenger hunt where each clue leads you to the next. You always start from the first clue (head) and must follow every clue in order. You can't skip to clue #7 directly — you must read clues 1 through 6 first.`,
    usecase: `Implementing stacks and queues, undo/redo history in text editors, adjacency lists for graphs, memory allocators (free block lists), music playlist management, browser forward-history chains.`,
    complexity: [
      ["Access by index","O(1)","O(n)","O(n)","O(n)"],
      ["Insert at head","O(1)","O(1)","O(1)","O(1)"],
      ["Insert at tail","O(1)","O(n)","O(n)","O(1)"],
      ["Insert at position","O(1)","O(n)","O(n)","O(1)"],
      ["Delete by value","O(1)","O(n)","O(n)","O(1)"],
      ["Search","O(1)","O(n)","O(n)","O(1)"]
    ],
    code: `# Complete Singly Linked List implementation

class Node:
    def __init__(self, data):
        self.data = data
        self.next = None


class SinglyLinkedList:
    def __init__(self):
        self.head = None
        self.length = 0

    # --- Insert ---
    def prepend(self, data):
        """O(1) - insert at beginning"""
        node = Node(data)
        node.next = self.head
        self.head = node
        self.length += 1

    def append(self, data):
        """O(n) - insert at end"""
        node = Node(data)
        if not self.head:
            self.head = node
        else:
            curr = self.head
            while curr.next:
                curr = curr.next
            curr.next = node
        self.length += 1

    def insert_at(self, pos, data):
        """O(n) - insert at position"""
        if pos == 0:
            self.prepend(data)
            return
        node = Node(data)
        curr = self.head
        for _ in range(pos - 1):
            if not curr: raise IndexError("Position out of range")
            curr = curr.next
        node.next = curr.next
        curr.next = node
        self.length += 1

    # --- Delete ---
    def delete_val(self, val):
        """O(n) - delete first occurrence of value"""
        if not self.head: return
        if self.head.data == val:
            self.head = self.head.next
            self.length -= 1
            return
        curr = self.head
        while curr.next:
            if curr.next.data == val:
                curr.next = curr.next.next
                self.length -= 1
                return
            curr = curr.next

    # --- Reverse ---
    def reverse(self):
        """O(n) time O(1) space - in-place reversal"""
        prev, curr = None, self.head
        while curr:
            nxt = curr.next
            curr.next = prev
            prev = curr
            curr = nxt
        self.head = prev

    # --- Find middle (Floyd's approach) ---
    def find_middle(self):
        """O(n) - slow/fast pointer technique"""
        slow = fast = self.head
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
        return slow.data if slow else None

    def to_list(self):
        result, curr = [], self.head
        while curr:
            result.append(curr.data)
            curr = curr.next
        return result

    def __repr__(self):
        return " -> ".join(map(str, self.to_list())) + " -> None"


# --- Usage ---
ll = SinglyLinkedList()
for v in [1, 2, 3, 4, 5]:
    ll.append(v)
print("List:", ll)                      # 1 -> 2 -> 3 -> 4 -> 5 -> None
ll.prepend(0)
print("After prepend 0:", ll)           # 0 -> 1 -> 2 -> 3 -> 4 -> 5 -> None
ll.reverse()
print("Reversed:", ll)                  # 5 -> 4 -> 3 -> 2 -> 1 -> 0 -> None
print("Middle:", ll.find_middle())      # 2`,
    questions: [
      { d:"easy", q:"Reverse a linked list in-place.",
        hint:"Use three pointers: prev, curr, next.",
        approach:"Iterate through the list. At each node: save next, point curr.next to prev, move prev to curr, move curr to saved next. Return prev as new head. O(n) time O(1) space." },
      { d:"medium", q:"Detect if a linked list has a cycle (Leetcode #141).",
        hint:"Floyd's cycle detection algorithm uses two pointers at different speeds.",
        approach:"Slow pointer moves 1 step, fast pointer moves 2 steps. If they meet, cycle exists. If fast reaches None, no cycle. O(n) time O(1) space." },
      { d:"hard", q:"Merge k sorted linked lists into one sorted list.",
        hint:"Use a min-heap of size k.",
        approach:"Push head of each list into a min-heap. Pop min node, add to result, push that node's next into heap. Repeat until heap empty. O(N log k) where N = total nodes, k = number of lists." }
    ],
    viz: "linked_list_viz"
  });

  /* ─────────────────────────────────────────── SORTING ── */
  reg("Binary Search", {
    theory: `<strong>Binary Search</strong> is a divide-and-conquer search algorithm that works on <em>sorted</em> arrays by repeatedly halving the search space. Starting with the full range [lo, hi], it checks the middle element: if equal to target, return it; if less, search the right half; if greater, search the left half. This halving means we need at most ⌈log₂ n⌉ steps.<br><br>
Binary search is deceptively simple to describe but tricky to implement correctly — specifically around the <strong>loop invariant</strong> and the boundary conditions (lo ≤ hi vs lo < hi, mid+1 vs mid). A well-known study found that ~90% of professional programmers make mistakes in their first attempt.<br><br>
<strong>Binary Search on Answer</strong> is an advanced pattern: when the answer lies in a monotonic domain, binary search on the answer itself and check feasibility. Example: "What's the minimum speed to eat all bananas in h hours?" — binary search on speed.`,
    analogy: `Binary search is the "hot or cold" guessing game played optimally. Instead of randomly guessing 1, 2, 3… you always guess the middle of the remaining range. With a range of 1 million, you find any number in at most 20 guesses.`,
    usecase: `Database index lookups (B-trees), sorted dictionary search, finding insertion points, git bisect for bug-finding, load balancing (binary search on threshold), square root approximation.`,
    complexity: [
      ["Binary Search","O(1)","O(log n)","O(log n)","O(1)"],
      ["Recursive Binary Search","O(1)","O(log n)","O(log n)","O(log n)"],
      ["Linear Search (baseline)","O(1)","O(n)","O(n)","O(1)"]
    ],
    code: `# Binary Search — iterative, recursive, and advanced patterns

def binary_search_iterative(arr, target):
    """Standard binary search. O(log n) time, O(1) space."""
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2  # avoids integer overflow
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1


def binary_search_recursive(arr, target, lo=0, hi=None):
    """Recursive variant. O(log n) time, O(log n) space."""
    if hi is None: hi = len(arr) - 1
    if lo > hi: return -1
    mid = (lo + hi) // 2
    if arr[mid] == target: return mid
    if arr[mid] < target: return binary_search_recursive(arr, target, mid+1, hi)
    return binary_search_recursive(arr, target, lo, mid-1)


def lower_bound(arr, target):
    """First index where arr[i] >= target (left insertion point)."""
    lo, hi = 0, len(arr)
    while lo < hi:
        mid = (lo + hi) // 2
        if arr[mid] < target: lo = mid + 1
        else: hi = mid
    return lo


def upper_bound(arr, target):
    """First index where arr[i] > target (right insertion point)."""
    lo, hi = 0, len(arr)
    while lo < hi:
        mid = (lo + hi) // 2
        if arr[mid] <= target: lo = mid + 1
        else: hi = mid
    return lo


def binary_search_rotated(arr, target):
    """Binary search in a rotated sorted array. O(log n)."""
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target: return mid
        # Left half sorted
        if arr[lo] <= arr[mid]:
            if arr[lo] <= target < arr[mid]: hi = mid - 1
            else: lo = mid + 1
        # Right half sorted
        else:
            if arr[mid] < target <= arr[hi]: lo = mid + 1
            else: hi = mid - 1
    return -1


# --- Binary Search on Answer ---
def min_eating_speed(piles, h):
    """
    Koko eating bananas — binary search on answer.
    Find min speed k so Koko can eat all piles in h hours.
    """
    def can_finish(speed):
        return sum(-(-p // speed) for p in piles) <= h  # ceil division

    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        if can_finish(mid): hi = mid
        else: lo = mid + 1
    return lo


# --- Tests ---
arr = [1, 3, 5, 7, 9, 11, 13, 15]
print(binary_search_iterative(arr, 7))   # 3
print(binary_search_rotated([4,5,6,7,0,1,2], 0))  # 4
print(min_eating_speed([3,6,7,11], 8))  # 4`,
    questions: [
      { d:"easy", q:"Find if a target exists in a sorted array.",
        hint:"Direct binary search application.",
        approach:"Standard binary search. While lo<=hi: check mid. Move lo or hi based on comparison. O(log n)." },
      { d:"medium", q:"Find the first and last position of a target in sorted array (Leetcode #34).",
        hint:"Two binary searches — lower_bound and upper_bound.",
        approach:"Use lower_bound to find first occurrence (leftmost index where arr[i]==target). Use upper_bound-1 for last occurrence. Both O(log n)." },
      { d:"hard", q:"Median of two sorted arrays (Leetcode #4) in O(log(m+n)).",
        hint:"Binary search on the partition point of the smaller array.",
        approach:"Partition arrays A and B such that left halves combined have (m+n)/2 elements. Binary search on partition index in smaller array. Ensure max(left_A, left_B) <= min(right_A, right_B). Compute median from boundary elements." }
    ],
    viz: "binary_search_viz"
  });

  reg("Merge Sort", {
    theory: `<strong>Merge Sort</strong> is a classic divide-and-conquer sorting algorithm with a guaranteed O(n log n) time complexity in all cases. It works in two phases:<br>
1. <strong>Divide:</strong> Recursively split the array in half until single-element sub-arrays (which are trivially sorted).<br>
2. <strong>Conquer (Merge):</strong> Merge adjacent sorted sub-arrays into larger sorted arrays using the two-pointer merge technique.<br><br>
Merge sort's key strength is its <strong>predictability</strong> — unlike quicksort, it cannot degrade to O(n²). It is also a <strong>stable sort</strong> (equal elements preserve their original order), making it the algorithm of choice when stability matters (e.g., sorting database records by multiple keys).<br><br>
The space cost is O(n) for the temporary merge buffer. External merge sort (for data too large for RAM) uses this principle on disk, merging sorted runs from multiple files.`,
    analogy: `Imagine sorting a shuffled deck of 64 cards. Split into two 32-card piles, sort each half (recursively split again), then merge the two sorted halves by always taking the smaller top card. Like sorting two phone books by merging page by page.`,
    usecase: `Python's built-in sort (Timsort is merge sort + insertion sort), Java's Arrays.sort for objects, external sorting of large datasets (merge sorted chunks from disk), sorting linked lists (no random access needed).`,
    complexity: [
      ["Merge Sort","O(n log n)","O(n log n)","O(n log n)","O(n)"],
      ["Quick Sort","O(n log n)","O(n log n)","O(n²)","O(log n)"],
      ["Bubble Sort","O(n)","O(n²)","O(n²)","O(1)"]
    ],
    code: `# Merge Sort — complete implementation with merge step visualised

def merge_sort(arr):
    """
    Recursive merge sort.
    Time: O(n log n) all cases | Space: O(n)
    """
    if len(arr) <= 1:
        return arr

    mid = len(arr) // 2
    left  = merge_sort(arr[:mid])   # sort left half
    right = merge_sort(arr[mid:])   # sort right half
    return merge(left, right)


def merge(left, right):
    """Merge two sorted arrays — O(n)"""
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:     # '<=' preserves stability
            result.append(left[i]); i += 1
        else:
            result.append(right[j]); j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    return result


def merge_sort_inplace(arr, lo=0, hi=None):
    """In-place merge sort (still O(n) space due to merge)"""
    if hi is None: hi = len(arr) - 1
    if lo >= hi: return
    mid = (lo + hi) // 2
    merge_sort_inplace(arr, lo, mid)
    merge_sort_inplace(arr, mid+1, hi)
    merge_inplace(arr, lo, mid, hi)


def merge_inplace(arr, lo, mid, hi):
    left  = arr[lo:mid+1]
    right = arr[mid+1:hi+1]
    i = j = 0
    k = lo
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            arr[k] = left[i]; i += 1
        else:
            arr[k] = right[j]; j += 1
        k += 1
    while i < len(left): arr[k] = left[i]; i += 1; k += 1
    while j < len(right): arr[k] = right[j]; j += 1; k += 1


def count_inversions(arr):
    """
    Count inversions using merge sort.
    An inversion is a pair (i,j) where i<j but arr[i]>arr[j].
    Time: O(n log n)
    """
    if len(arr) <= 1:
        return arr, 0
    mid = len(arr) // 2
    left, lc  = count_inversions(arr[:mid])
    right, rc = count_inversions(arr[mid:])
    merged, mc = merge_count(left, right)
    return merged, lc + rc + mc


def merge_count(left, right):
    result, count = [], 0
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i]); i += 1
        else:
            result.append(right[j]); j += 1
            count += len(left) - i  # all remaining lefts > right[j]
    result.extend(left[i:]); result.extend(right[j:])
    return result, count


# --- Tests ---
arr = [38, 27, 43, 3, 9, 82, 10]
print("Sorted:", merge_sort(arr))    # [3, 9, 10, 27, 38, 43, 82]
_, inv = count_inversions([3, 1, 2])
print("Inversions in [3,1,2]:", inv) # 2`,
    questions: [
      { d:"easy", q:"Sort an array using merge sort.",
        hint:"Divide at midpoint, recursively sort, merge.",
        approach:"Standard merge sort. Base case: len ≤ 1. Split at mid. Merge two sorted halves with two-pointer technique." },
      { d:"medium", q:"Count the number of inversions in an array.",
        hint:"Modify merge step to count cross inversions.",
        approach:"During merge, when right[j] < left[i], all remaining elements in left (i to end) form inversions with right[j]. Add len(left)-i to count. Total O(n log n)." },
      { d:"hard", q:"Sort a linked list using merge sort in O(n log n) time and O(1) space.",
        hint:"Find middle using slow/fast pointers. Merge sorted halves.",
        approach:"Use slow/fast pointer to find mid. Split list. Recursively sort each half. Merge in-place. The split/merge steps are O(n), log n levels deep → O(n log n). Space is O(log n) for recursion stack." }
    ],
    viz: "merge_sort_viz"
  });

  reg("Quick Sort", {
    theory: `<strong>Quicksort</strong> is a highly efficient, in-place sorting algorithm that uses the divide-and-conquer strategy around a <em>pivot</em> element. The algorithm selects a pivot, partitions the array so all elements less than the pivot are on its left and all greater are on its right, then recursively sorts each partition.<br><br>
<strong>The Partition step</strong> is the heart of quicksort. Lomuto's partition selects the last element as pivot and uses a single scan. Hoare's partition uses two pointers converging from both ends and is ~3x faster in practice.<br><br>
Quicksort's average case is O(n log n) but worst case is O(n²) when the pivot is always the smallest or largest element (sorted/reverse-sorted input). <strong>Randomised quicksort</strong> shuffles or randomly selects the pivot to make worst-case extremely unlikely (expected O(n log n)).<br><br>
Despite identical asymptotic complexity to merge sort, quicksort is typically faster in practice due to better cache performance (in-place, sequential memory access).`,
    analogy: `Quicksort is like sorting a hand of cards by picking one card as a "divider," putting all smaller cards to its left and all larger to its right, then repeating independently on each side. The smart choice of divider (median) makes this blazingly fast.`,
    usecase: `C's qsort(), Java's Arrays.sort() for primitives, database query engines, in-memory sorting where cache performance matters, GNU sort utility.`,
    complexity: [
      ["Quick Sort (random pivot)","O(n log n)","O(n log n)","O(n log n) expected","O(log n)"],
      ["Quick Sort (bad pivot)","O(n log n)","O(n log n)","O(n²)","O(n)"],
      ["Merge Sort","O(n log n)","O(n log n)","O(n log n)","O(n)"]
    ],
    code: `# Quick Sort — Lomuto, Hoare, and 3-way partition

import random

# --- Lomuto Partition (simpler) ---
def quicksort_lomuto(arr, lo=0, hi=None):
    """Lomuto partition scheme. Pivot = last element."""
    if hi is None: hi = len(arr) - 1
    if lo < hi:
        p = partition_lomuto(arr, lo, hi)
        quicksort_lomuto(arr, lo, p-1)
        quicksort_lomuto(arr, p+1, hi)

def partition_lomuto(arr, lo, hi):
    pivot = arr[hi]
    i = lo - 1
    for j in range(lo, hi):
        if arr[j] <= pivot:
            i += 1
            arr[i], arr[j] = arr[j], arr[i]
    arr[i+1], arr[hi] = arr[hi], arr[i+1]
    return i + 1


# --- Hoare Partition (faster in practice) ---
def quicksort_hoare(arr, lo=0, hi=None):
    """Hoare partition scheme. Pivot = first element."""
    if hi is None: hi = len(arr) - 1
    if lo < hi:
        p = partition_hoare(arr, lo, hi)
        quicksort_hoare(arr, lo, p)
        quicksort_hoare(arr, p+1, hi)

def partition_hoare(arr, lo, hi):
    pivot = arr[lo]
    i, j = lo - 1, hi + 1
    while True:
        i += 1
        while arr[i] < pivot: i += 1
        j -= 1
        while arr[j] > pivot: j -= 1
        if i >= j: return j
        arr[i], arr[j] = arr[j], arr[i]


# --- Randomised Quicksort ---
def quicksort_random(arr, lo=0, hi=None):
    """Random pivot prevents O(n^2) worst case."""
    if hi is None: hi = len(arr) - 1
    if lo < hi:
        rand = random.randint(lo, hi)
        arr[rand], arr[hi] = arr[hi], arr[rand]  # swap random to end
        p = partition_lomuto(arr, lo, hi)
        quicksort_random(arr, lo, p-1)
        quicksort_random(arr, p+1, hi)


# --- 3-way Partition (Dutch National Flag) for duplicates ---
def quicksort_3way(arr, lo=0, hi=None):
    """Handles many duplicates in O(n) for constant keys."""
    if hi is None: hi = len(arr) - 1
    if lo >= hi: return
    lt, gt = lo, hi
    pivot = arr[lo]
    i = lo + 1
    while i <= gt:
        if arr[i] < pivot:
            arr[i], arr[lt] = arr[lt], arr[i]; lt += 1; i += 1
        elif arr[i] > pivot:
            arr[i], arr[gt] = arr[gt], arr[i]; gt -= 1
        else:
            i += 1
    quicksort_3way(arr, lo, lt-1)
    quicksort_3way(arr, gt+1, hi)


# --- Tests ---
a = [3,6,8,10,1,2,1]
quicksort_3way(a)
print("3-way sorted:", a)   # [1,1,2,3,6,8,10]`,
    questions: [
      { d:"medium", q:"Find the k-th largest element in an unsorted array in O(n) average time.",
        hint:"Quickselect — only recurse into one partition.",
        approach:"Quickselect: partition around a random pivot. If pivot is at position n-k, return it. If pivot_pos < n-k, recurse right. Else recurse left. Average O(n), worst O(n²). Median-of-medians guarantees O(n) worst case." },
      { d:"hard", q:"Sort an array with many duplicate elements efficiently (e.g., [3,3,1,1,2,2,1,3]).",
        hint:"3-way partition (Dutch National Flag) handles duplicates in O(n) for constant distinct values.",
        approach:"3-way partition divides arr into <pivot, ==pivot, >pivot. Elements equal to pivot are already in their final position. Recurse only on <pivot and >pivot partitions. For k distinct values: O(n log k)." }
    ],
    viz: "quick_sort_viz"
  });

  /* ─────────────────────────────────────────── GRAPHS ── */
  reg("Breadth-First Search (BFS)", {
    theory: `<strong>Breadth-First Search</strong> explores a graph level by level — it visits all nodes at distance 1 from the source before visiting nodes at distance 2, and so on. This is implemented using a <strong>queue</strong> (FIFO), which naturally processes nodes in the order they were discovered.<br><br>
<strong>Algorithm:</strong> Enqueue source, mark visited. While queue non-empty: dequeue node u, process u, enqueue all unvisited neighbors of u (mark visited immediately when enqueued to prevent duplicates).<br><br>
BFS guarantees finding the <strong>shortest path</strong> (in terms of number of edges) in an unweighted graph, because the first time BFS reaches a node is via the fewest edges. This property makes BFS the foundation for shortest-path algorithms in unweighted settings.<br><br>
<strong>Time complexity:</strong> O(V + E) where V = vertices, E = edges. Every vertex and edge is processed exactly once.`,
    analogy: `BFS is like dropping a stone in a pond — the ripples expand outward in concentric circles. All nodes one hop away are visited before any node two hops away. It's also like searching a building floor by floor: fully search floor 1 before going to floor 2.`,
    usecase: `Shortest path in unweighted graphs, web crawlers (level by level), social network "degrees of separation", broadcasting in networks, solving mazes, word ladder problems, bipartite graph checking.`,
    complexity: [
      ["BFS (adjacency list)","O(V+E)","O(V+E)","O(V+E)","O(V)"],
      ["BFS (adjacency matrix)","O(V²)","O(V²)","O(V²)","O(V)"],
      ["DFS","O(V+E)","O(V+E)","O(V+E)","O(V)"]
    ],
    code: `# BFS — standard, shortest path, and level-order

from collections import deque

def bfs(graph, start):
    """Standard BFS traversal. Returns visit order."""
    visited = set([start])
    queue   = deque([start])
    order   = []

    while queue:
        node = queue.popleft()
        order.append(node)
        for neighbor in graph[node]:
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)
    return order


def bfs_shortest_path(graph, start, end):
    """
    BFS shortest path (min edges) in unweighted graph.
    Returns list of nodes on path, or None if unreachable.
    """
    if start == end: return [start]
    visited = {start: None}  # node -> parent
    queue = deque([start])

    while queue:
        node = queue.popleft()
        for neighbor in graph[node]:
            if neighbor not in visited:
                visited[neighbor] = node
                if neighbor == end:
                    # reconstruct path
                    path = []
                    cur = end
                    while cur is not None:
                        path.append(cur)
                        cur = visited[cur]
                    return path[::-1]
                queue.append(neighbor)
    return None  # no path


def bfs_levels(graph, start):
    """Returns nodes grouped by level/distance from start."""
    levels = [[start]]
    visited = {start}
    while levels[-1]:
        next_level = []
        for node in levels[-1]:
            for nb in graph[node]:
                if nb not in visited:
                    visited.add(nb)
                    next_level.append(nb)
        if next_level:
            levels.append(next_level)
    return levels


def word_ladder(begin, end, word_list):
    """
    BFS word ladder — min transformations to reach end word.
    Each step changes exactly one character.
    """
    word_set = set(word_list)
    if end not in word_set: return 0

    queue = deque([(begin, 1)])
    visited = {begin}
    while queue:
        word, steps = queue.popleft()
        for i in range(len(word)):
            for c in 'abcdefghijklmnopqrstuvwxyz':
                nw = word[:i] + c + word[i+1:]
                if nw == end: return steps + 1
                if nw in word_set and nw not in visited:
                    visited.add(nw)
                    queue.append((nw, steps+1))
    return 0


# --- Example ---
graph = {
    0: [1, 2],
    1: [0, 3, 4],
    2: [0, 4],
    3: [1, 5],
    4: [1, 2, 5],
    5: [3, 4]
}
print("BFS order:", bfs(graph, 0))
print("Shortest path 0->5:", bfs_shortest_path(graph, 0, 5))
print("Levels:", bfs_levels(graph, 0))`,
    questions: [
      { d:"easy", q:"Find the shortest path (in edges) from node A to node B in an unweighted graph.",
        hint:"BFS always finds the shortest path in unweighted graphs.",
        approach:"BFS from A. Track parent of each visited node. When B is reached, reconstruct path by following parents back to A. O(V+E)." },
      { d:"medium", q:"Check if a graph is bipartite (2-colorable) using BFS.",
        hint:"Try to 2-color the graph. BFS and alternate colors.",
        approach:"BFS from each unvisited node. Assign alternating colors 0/1. If a neighbor has the same color as current node, graph is not bipartite. O(V+E)." },
      { d:"hard", q:"Minimum steps to reach target in a chess knight's tour on an n×n board.",
        hint:"Model as BFS on a grid where moves are all valid knight moves.",
        approach:"BFS on (row, col) grid. From each position, enqueue all 8 valid knight moves not yet visited. First time target is reached is minimum steps. O(n²) time and space." }
    ],
    viz: "bfs_viz"
  });

  reg("Dijkstra's Algorithm", {
    theory: `<strong>Dijkstra's Algorithm</strong> finds the shortest paths from a <em>single source</em> to all other vertices in a weighted graph with <strong>non-negative edge weights</strong>. It's the graph equivalent of BFS, but uses a <strong>priority queue (min-heap)</strong> to always process the closest unvisited vertex next — a greedy strategy proven optimal.<br><br>
<strong>Core idea:</strong> Maintain a distance array <code>dist[]</code> initialised to ∞ except source = 0. Use a min-heap keyed by distance. Repeatedly extract the minimum-distance vertex u, then <em>relax</em> all edges (u, v): if dist[u] + w(u,v) < dist[v], update dist[v] and push (dist[v], v) to heap.<br><br>
<strong>Why non-negative weights?</strong> With negative edges, a shorter path might be discovered after a vertex is finalised, violating Dijkstra's greedy assumption. Use Bellman-Ford for negative edges.<br><br>
With a binary min-heap: O((V + E) log V). With a Fibonacci heap: O(E + V log V) — optimal but complex to implement.`,
    analogy: `Dijkstra is like ripples in a pond where thick mud slows ripples differently in each direction. The ripple always propagates fastest along the lowest-resistance path first. Every time a location is first reached by a ripple, that's its shortest-path distance.`,
    usecase: `Google Maps / GPS navigation, internet routing protocols (OSPF), flight path optimization, network latency minimization, video game pathfinding (A* is Dijkstra with heuristic).`,
    complexity: [
      ["Dijkstra (binary heap)","O((V+E)log V)","O((V+E)log V)","O((V+E)log V)","O(V+E)"],
      ["Dijkstra (array)","O(V²)","O(V²)","O(V²)","O(V)"],
      ["Bellman-Ford","O(VE)","O(VE)","O(VE)","O(V)"],
      ["BFS (unweighted)","O(V+E)","O(V+E)","O(V+E)","O(V)"]
    ],
    code: `# Dijkstra's Algorithm — with heap and path reconstruction

import heapq
from math import inf

def dijkstra(graph, source):
    """
    Dijkstra's shortest path from source to all nodes.
    graph: dict {node: [(neighbor, weight), ...]}
    Returns: dist dict, prev dict for path reconstruction
    Time: O((V+E) log V) | Space: O(V+E)
    """
    dist = {node: inf for node in graph}
    dist[source] = 0
    prev = {node: None for node in graph}
    heap = [(0, source)]   # (distance, node)

    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:    # stale entry, skip
            continue
        for v, w in graph[u]:
            new_dist = dist[u] + w
            if new_dist < dist[v]:
                dist[v] = new_dist
                prev[v] = u
                heapq.heappush(heap, (new_dist, v))

    return dist, prev


def reconstruct_path(prev, start, end):
    """Reconstruct shortest path from start to end."""
    path = []
    cur = end
    while cur is not None:
        path.append(cur)
        cur = prev[cur]
    path.reverse()
    return path if path[0] == start else []


def dijkstra_k_shortest(graph, source, k):
    """
    Find k-th shortest path distance from source to all nodes.
    Uses a modified Dijkstra that allows k visits per node.
    """
    n = max(graph.keys()) + 1
    count = [0] * n
    dist  = [inf] * n
    dist[source] = 0
    heap = [(0, source)]

    while heap:
        d, u = heapq.heappop(heap)
        count[u] += 1
        if count[u] > k: continue
        if count[u] == k and u == n-1:
            return d
        for v, w in graph[u]:
            heapq.heappush(heap, (d + w, v))
    return -1


# --- Example ---
graph = {
    0: [(1, 4), (2, 1)],
    1: [(3, 1)],
    2: [(1, 2), (3, 5)],
    3: []
}
dist, prev = dijkstra(graph, 0)
print("Distances:", dist)              # {0:0, 1:3, 2:1, 3:4}
print("Path 0->3:", reconstruct_path(prev, 0, 3))  # [0, 2, 1, 3]`,
    questions: [
      { d:"medium", q:"Find shortest path in a weighted directed graph from node 0 to node n-1.",
        hint:"Build adjacency list from edge list, apply Dijkstra.",
        approach:"Build graph dict. Run Dijkstra from 0. Return dist[n-1]. O((V+E) log V)." },
      { d:"medium", q:"Network delay time: find the time for all nodes to receive a signal from source k (Leetcode #743).",
        hint:"Dijkstra from k, return max of all dist[] values.",
        approach:"Dijkstra from k. If any node unreachable (dist=inf), return -1. Otherwise return max(dist.values())." },
      { d:"hard", q:"Find cheapest flights within k stops (Leetcode #787) — modified shortest path with constraint.",
        hint:"Bellman-Ford or BFS with k+1 levels. Not standard Dijkstra.",
        approach:"Run k+1 rounds of Bellman-Ford relaxation (only using edges from previous round's updated nodes). Or BFS with state (node, stops_remaining). Track best cost to reach each (node, stops) pair." }
    ],
    viz: "dijkstra_viz"
  });

  /* ─────────────────────────────────────────── DP ── */
  reg("0/1 Knapsack", {
    theory: `The <strong>0/1 Knapsack</strong> is the quintessential dynamic programming problem. Given n items each with a weight and value, and a knapsack of capacity W, find the maximum total value you can carry. The "0/1" means each item is either fully included (1) or not (0) — no fractions.<br><br>
<strong>Subproblem:</strong> <code>dp[i][w]</code> = maximum value using first i items with capacity w.<br>
<strong>Recurrence:</strong><br>
• If <code>weight[i] > w</code>: <code>dp[i][w] = dp[i-1][w]</code> (can't take item i)<br>
• Else: <code>dp[i][w] = max(dp[i-1][w], value[i] + dp[i-1][w-weight[i]])</code><br><br>
<strong>Space optimisation:</strong> Since dp[i] only depends on dp[i-1], we can use a 1D array of size W+1, iterating weights in <em>reverse</em> order to avoid using the same item twice.<br><br>
This problem models countless real decisions: portfolio selection, cargo loading, project selection under budget, memory allocation.`,
    analogy: `Imagine packing for a hiking trip with a weight limit. You have 10 items, each with a weight and how much enjoyment it brings. You want maximum enjoyment without exceeding the pack weight. The DP table records "what's the best I can do with items 1..i and exactly capacity c?"`,
    usecase: `Investment portfolio optimisation (budget constraint), cargo loading, resource allocation in cloud computing, feature selection in machine learning, cutting stock problems in manufacturing.`,
    complexity: [
      ["0/1 Knapsack DP","O(nW)","O(nW)","O(nW)","O(nW)"],
      ["0/1 Knapsack DP (space opt)","O(nW)","O(nW)","O(nW)","O(W)"],
      ["Brute Force","O(2ⁿ)","O(2ⁿ)","O(2ⁿ)","O(n)"],
      ["Meet in Middle","O(2^(n/2))","O(2^(n/2))","O(2^(n/2))","O(2^(n/2))"]
    ],
    code: `# 0/1 Knapsack — 2D DP, 1D optimized, and backtracking solution

def knapsack_2d(weights, values, W):
    """
    2D DP table approach.
    dp[i][w] = max value using first i items with capacity w.
    Time: O(n*W) | Space: O(n*W)
    """
    n = len(weights)
    dp = [[0]*(W+1) for _ in range(n+1)]

    for i in range(1, n+1):
        for w in range(W+1):
            # don't take item i
            dp[i][w] = dp[i-1][w]
            # take item i if it fits
            if weights[i-1] <= w:
                dp[i][w] = max(dp[i][w],
                    values[i-1] + dp[i-1][w - weights[i-1]])

    return dp[n][W], dp  # return value and table for backtracking


def knapsack_1d(weights, values, W):
    """
    Space-optimized 1D DP.
    MUST iterate w in reverse to avoid reusing items.
    Time: O(n*W) | Space: O(W)
    """
    dp = [0] * (W+1)
    for i in range(len(weights)):
        for w in range(W, weights[i]-1, -1):  # reverse order!
            dp[w] = max(dp[w], values[i] + dp[w - weights[i]])
    return dp[W]


def knapsack_items(weights, values, W):
    """
    Returns both max value and the items selected.
    Uses 2D table for backtracking.
    """
    n = len(weights)
    val, dp = knapsack_2d(weights, values, W)

    # Backtrack to find selected items
    items = []
    w = W
    for i in range(n, 0, -1):
        if dp[i][w] != dp[i-1][w]:
            items.append(i-1)       # item index (0-based)
            w -= weights[i-1]
    return val, items[::-1]


def unbounded_knapsack(weights, values, W):
    """
    Unbounded: each item can be used unlimited times.
    Iterate w FORWARD (allowing reuse).
    Time: O(n*W) | Space: O(W)
    """
    dp = [0] * (W+1)
    for w in range(1, W+1):
        for i in range(len(weights)):
            if weights[i] <= w:
                dp[w] = max(dp[w], values[i] + dp[w - weights[i]])
    return dp[W]


# --- Tests ---
weights = [1, 3, 4, 5]
values  = [1, 4, 5, 7]
W = 7
print("Max value (2D):", knapsack_2d(weights, values, W)[0])  # 9
print("Max value (1D):", knapsack_1d(weights, values, W))      # 9
val, chosen = knapsack_items(weights, values, W)
print(f"Value {val}, items: {chosen}")  # items [1,2] (weight 3+4=7, val 4+5=9)
print("Unbounded:", unbounded_knapsack([1,3,4,5],[1,4,5,7], 7))  # 9`,
    questions: [
      { d:"medium", q:"Coin change problem: minimum number of coins to make amount n (Leetcode #322).",
        hint:"Unbounded knapsack where each coin can be reused.",
        approach:"dp[0]=0, dp[i]=min(dp[i-coin]+1) for all coins ≤ i. Answer is dp[amount]. If dp[amount]=inf, return -1. O(amount × coins)." },
      { d:"medium", q:"Partition array into two subsets with equal sum (Leetcode #416).",
        hint:"Check if subset with sum = total/2 exists. Becomes subset sum problem.",
        approach:"If total is odd, impossible. Otherwise find if subset summing to total/2 exists. DP: dp[s] = True if sum s achievable. For each num, iterate s from total/2 down to num: dp[s] |= dp[s-num]. O(n × total)." },
      { d:"hard", q:"Count the number of ways to make change for amount n using given coins.",
        hint:"Unbounded knapsack variant counting ways instead of optimizing value.",
        approach:"dp[0]=1 (one way to make 0: use nothing). For each coin, for w from coin to amount: dp[w] += dp[w-coin]. Order: iterate coins in outer loop (each coin counted once in order) for combinations. O(coins × amount)." }
    ],
    viz: "knapsack_viz"
  });

  reg("Floyd Cycle Detection", {
    theory: `<strong>Floyd's Cycle Detection Algorithm</strong> (also known as the "tortoise and hare" algorithm) detects cycles in linked lists and sequences using only O(1) space. It uses two pointers: <em>slow</em> advances one step at a time, <em>fast</em> advances two steps. If a cycle exists, fast will eventually lap slow and they'll meet inside the cycle.<br><br>
<strong>Phase 1 — Detect:</strong> Move slow and fast until they meet (cycle exists) or fast reaches null (no cycle).<br>
<strong>Phase 2 — Find entry point:</strong> Reset one pointer to head. Move both pointers one step at a time. Where they meet again is the cycle entry point.<br><br>
<strong>Mathematical proof:</strong> Let F = distance to cycle entry, C = cycle length, k = meeting point offset. When slow has traveled F+k steps, fast has traveled 2(F+k) steps = F + k + m×C for some integer m. This shows F + k ≡ 0 (mod C), which yields the Phase 2 property.`,
    analogy: `Two runners on a circular track: one slow (one lap per minute), one fast (two laps per minute). If the track is circular, the fast runner will eventually lap and catch the slow runner. The meeting point tells you where the loop begins.`,
    usecase: `Detecting memory leaks (circular references in garbage collection), finding duplicate numbers in arrays (treat as linked list via value → index mapping), detecting infinite loops in state machines.`,
    complexity: [
      ["Detect cycle","O(n)","O(n)","O(n)","O(1)"],
      ["Find cycle entry","O(n)","O(n)","O(n)","O(1)"],
      ["Naïve (hash set)","O(n)","O(n)","O(n)","O(n)"]
    ],
    code: `# Floyd's Cycle Detection

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def has_cycle(head):
    """Detect if linked list has a cycle. O(n) time O(1) space."""
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False


def find_cycle_start(head):
    """
    Find the node where cycle begins.
    Phase 1: detect. Phase 2: find entry.
    """
    slow = fast = head
    # Phase 1: find meeting point inside cycle
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            break
    else:
        return None  # no cycle

    # Phase 2: move head pointer, keep slow at meeting point
    ptr = head
    while ptr is not slow:
        ptr = ptr.next
        slow = slow.next
    return ptr  # cycle entry node


def find_duplicate_number(nums):
    """
    Find duplicate in array [1..n] with one duplicate.
    Treat array as linked list: index -> nums[index]
    Uses Floyd's cycle detection!
    Time O(n) Space O(1)
    """
    slow = fast = nums[0]
    # Phase 1
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    # Phase 2
    slow = nums[0]
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]
    return slow


# --- Build test list with cycle ---
nodes = [ListNode(i) for i in range(6)]
for i in range(4): nodes[i].next = nodes[i+1]
nodes[4].next = nodes[5]
nodes[5].next = nodes[2]  # cycle: 5 -> 2

print("Has cycle:", has_cycle(nodes[0]))         # True
print("Cycle starts at:", find_cycle_start(nodes[0]).val)  # 2
print("Duplicate in [1,3,4,2,2]:", find_duplicate_number([1,3,4,2,2]))  # 2`,
    questions: [
      { d:"medium", q:"Find the node where a cycle begins in a linked list (Leetcode #142).",
        hint:"Floyd's two-phase algorithm.",
        approach:"Phase 1: slow+1, fast+2 until they meet. Phase 2: reset one to head, both advance by 1. Where they meet is the cycle entry. O(n) time O(1) space." },
      { d:"medium", q:"Find the duplicate number in array of n+1 integers in range [1,n] without modifying array (Leetcode #287).",
        hint:"Model as linked list: i -> nums[i]. Duplicate creates a cycle.",
        approach:"Apply Floyd's to the sequence: start at nums[0]. Two phases find the duplicate value in O(n) time O(1) space." }
    ],
    viz: "floyd_viz"
  });

  /* ─────────────────────────────────────────── TREES ── */
  reg("Binary Search Tree", {
    theory: `A <strong>Binary Search Tree (BST)</strong> is a binary tree where every node satisfies the <em>BST property</em>: all values in the left subtree are strictly less than the node's value, and all values in the right subtree are strictly greater. This property enables efficient O(log n) search, insert, and delete operations on average.<br><br>
<strong>Operations:</strong><br>
• <strong>Search:</strong> Compare target with root. If equal, found. If less, search left; if greater, search right. Recurse or iterate.<br>
• <strong>Insert:</strong> Follow search path to find where the new node would be, then insert as a leaf.<br>
• <strong>Delete:</strong> Three cases: (1) leaf node — simply remove; (2) one child — replace with child; (3) two children — replace with in-order successor (smallest in right subtree), then delete the successor.<br><br>
<strong>In-order traversal of BST gives sorted output</strong> — a key property used in sorting and range queries.<br><br>
<strong>Degradation:</strong> In the worst case (sorted input), BST becomes a linked list with O(n) operations. Self-balancing BSTs (AVL, Red-Black) guarantee O(log n).`,
    analogy: `A BST is like a well-organised filing cabinet. Each drawer is labelled. "Less than this label? Go to the left drawer. Greater? Go right." You always narrow down your search by half at each drawer — in a balanced tree.`,
    usecase: `Database indexing (B+ Trees are BSTs for disk), in-memory sorted sets (C++ std::set, Java TreeMap), range query operations, finding floor/ceiling values, implementing sorted dictionaries.`,
    complexity: [
      ["Search (balanced)","O(1)","O(log n)","O(log n)","O(n)"],
      ["Search (skewed)","O(1)","O(n)","O(n)","O(n)"],
      ["Insert (balanced)","O(1)","O(log n)","O(log n)","O(n)"],
      ["Delete (balanced)","O(1)","O(log n)","O(log n)","O(n)"]
    ],
    code: `# Binary Search Tree — complete implementation

class BSTNode:
    def __init__(self, val):
        self.val = val
        self.left = self.right = None


class BST:
    def __init__(self):
        self.root = None

    # --- Insert ---
    def insert(self, val):
        """Iterative insert. O(h) where h = height."""
        node = BSTNode(val)
        if not self.root:
            self.root = node; return
        curr = self.root
        while True:
            if val < curr.val:
                if not curr.left: curr.left = node; break
                curr = curr.left
            elif val > curr.val:
                if not curr.right: curr.right = node; break
                curr = curr.right
            else:
                break  # duplicate, ignore

    # --- Search ---
    def search(self, val):
        """Iterative search. Returns node or None."""
        curr = self.root
        while curr:
            if val == curr.val: return curr
            curr = curr.left if val < curr.val else curr.right
        return None

    # --- Delete ---
    def delete(self, val):
        """Delete node with given value. O(h)."""
        self.root = self._delete(self.root, val)

    def _delete(self, node, val):
        if not node: return None
        if val < node.val:
            node.left = self._delete(node.left, val)
        elif val > node.val:
            node.right = self._delete(node.right, val)
        else:
            # Case 1 & 2: 0 or 1 child
            if not node.left: return node.right
            if not node.right: return node.left
            # Case 3: 2 children — replace with inorder successor
            successor = self._min_node(node.right)
            node.val = successor.val
            node.right = self._delete(node.right, successor.val)
        return node

    def _min_node(self, node):
        while node.left: node = node.left
        return node

    # --- Traversals ---
    def inorder(self):
        """Inorder = sorted output for BST."""
        result = []
        def _in(n):
            if not n: return
            _in(n.left); result.append(n.val); _in(n.right)
        _in(self.root)
        return result

    # --- Validate BST ---
    def is_valid(self):
        def _valid(n, lo=float('-inf'), hi=float('inf')):
            if not n: return True
            if not (lo < n.val < hi): return False
            return (_valid(n.left, lo, n.val) and
                    _valid(n.right, n.val, hi))
        return _valid(self.root)

    # --- Floor and Ceiling ---
    def floor(self, val):
        """Largest value in BST <= val."""
        res = None
        curr = self.root
        while curr:
            if curr.val == val: return val
            if curr.val < val: res = curr.val; curr = curr.right
            else: curr = curr.left
        return res

    def ceiling(self, val):
        """Smallest value in BST >= val."""
        res = None
        curr = self.root
        while curr:
            if curr.val == val: return val
            if curr.val > val: res = curr.val; curr = curr.left
            else: curr = curr.right
        return res


# --- Tests ---
bst = BST()
for v in [5, 3, 7, 1, 4, 6, 8]:
    bst.insert(v)
print("Inorder:", bst.inorder())   # [1,3,4,5,6,7,8]
print("Valid BST:", bst.is_valid()) # True
print("Floor(4.5):", bst.floor(4)) # 4
bst.delete(3)
print("After delete 3:", bst.inorder())  # [1,4,5,6,7,8]`,
    questions: [
      { d:"easy", q:"Find the lowest common ancestor (LCA) of two nodes in a BST.",
        hint:"Use BST property: if both nodes are less than root, LCA is in left subtree.",
        approach:"Iterate from root. If both p,q < root.val: go left. If both > root.val: go right. Otherwise current node is LCA. O(h) time O(1) space." },
      { d:"medium", q:"Convert a sorted array to a height-balanced BST.",
        hint:"Pick the middle element as root to ensure balance.",
        approach:"Recursively pick mid = (lo+hi)//2 as root. Build left subtree from arr[lo..mid-1], right from arr[mid+1..hi]. O(n) time and space." },
      { d:"hard", q:"Recover BST: two nodes were swapped. Restore the BST by swapping back.",
        hint:"Inorder traversal should be sorted. Find the two violations.",
        approach:"Inorder traversal. Track prev node. First violation: prev.val > curr.val — mark prev as first, curr as second candidate. Second violation updates second candidate. Swap values. O(n) time, O(1) space with Morris traversal." }
    ],
    viz: "bst_viz"
  });

  /* ─────────────────────────────────────────── HASHING ── */
  reg("Hash Tables & Hash Maps", {
    theory: `A <strong>hash table</strong> is a data structure that maps keys to values using a <em>hash function</em> to compute an array index. The ideal hash function distributes keys uniformly across the array (called buckets), minimising collisions while being fast to compute.<br><br>
<strong>Hash function properties:</strong> Deterministic (same input → same output), fast to compute O(1), uniform distribution, avalanche effect (small input change → vastly different hash).<br><br>
<strong>Collision resolution:</strong><br>
• <strong>Separate chaining:</strong> Each bucket holds a linked list of all entries hashing to that index. O(1) average, O(n) worst if all keys collide.<br>
• <strong>Open addressing:</strong> When collision occurs, probe for the next empty slot. Linear probing (+1), quadratic probing (+i²), double hashing (second hash function).<br><br>
<strong>Load factor</strong> α = n/m (items/buckets). When α exceeds a threshold (typically 0.75), <strong>rehashing</strong> doubles the table and re-inserts all entries — amortised O(1) per insert.`,
    analogy: `A hash table is like a library catalogue. Instead of searching every shelf, the catalogue (hash function) tells you exactly which room and shelf to look. If two books map to the same shelf (collision), that shelf holds a small list of books.`,
    usecase: `Database query caching, symbol tables in compilers, spell checkers, password hashing (cryptographic), counting word frequencies, set membership testing, memoisation in DP.`,
    complexity: [
      ["Insert","O(1)","O(1)","O(n)","O(n)"],
      ["Search","O(1)","O(1)","O(n)","O(n)"],
      ["Delete","O(1)","O(1)","O(n)","O(n)"],
      ["Space","–","–","–","O(n)"]
    ],
    code: `# Hash Table from scratch — separate chaining

class HashNode:
    def __init__(self, key, value):
        self.key = key
        self.value = value
        self.next = None


class HashMap:
    def __init__(self, capacity=16, load_factor=0.75):
        self.capacity = capacity
        self.load_factor = load_factor
        self.size = 0
        self.buckets = [None] * self.capacity

    def _hash(self, key):
        """Polynomial rolling hash for strings, Python hash for others."""
        return hash(key) % self.capacity

    def put(self, key, value):
        """Insert or update. O(1) average."""
        idx = self._hash(key)
        node = self.buckets[idx]
        while node:
            if node.key == key:
                node.value = value  # update
                return
            node = node.next
        # prepend new node
        new_node = HashNode(key, value)
        new_node.next = self.buckets[idx]
        self.buckets[idx] = new_node
        self.size += 1
        if self.size / self.capacity > self.load_factor:
            self._rehash()

    def get(self, key, default=None):
        """O(1) average lookup."""
        idx = self._hash(key)
        node = self.buckets[idx]
        while node:
            if node.key == key: return node.value
            node = node.next
        return default

    def remove(self, key):
        """O(1) average delete."""
        idx = self._hash(key)
        prev, curr = None, self.buckets[idx]
        while curr:
            if curr.key == key:
                if prev: prev.next = curr.next
                else: self.buckets[idx] = curr.next
                self.size -= 1
                return True
            prev, curr = curr, curr.next
        return False

    def _rehash(self):
        """Double capacity and reinsert all. Amortized O(1) per insert."""
        old_buckets = self.buckets
        self.capacity *= 2
        self.buckets = [None] * self.capacity
        self.size = 0
        for head in old_buckets:
            node = head
            while node:
                self.put(node.key, node.value)
                node = node.next

    def keys(self):
        result = []
        for head in self.buckets:
            node = head
            while node: result.append(node.key); node = node.next
        return result


# --- Common interview patterns ---
def two_sum(nums, target):
    """O(n) using hash map."""
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return []

def group_anagrams(words):
    """Group words that are anagrams of each other."""
    groups = {}
    for w in words:
        key = tuple(sorted(w))  # canonical form
        groups.setdefault(key, []).append(w)
    return list(groups.values())


# --- Tests ---
hm = HashMap()
hm.put("name", "Alice"); hm.put("age", 30)
print(hm.get("name"))                    # Alice
print(two_sum([2,7,11,15], 9))           # [0,1]
print(group_anagrams(["eat","tea","tan","ate","nat","bat"]))`,
    questions: [
      { d:"easy", q:"Two Sum: find indices of two numbers that add to target (Leetcode #1).",
        hint:"Hash map stores value → index. Look up target - current.",
        approach:"For each num at index i: check if (target-num) in map. If yes, return [map[target-num], i]. Else map[num] = i. O(n) time O(n) space." },
      { d:"medium", q:"Find the longest substring without repeating characters (Leetcode #3).",
        hint:"Sliding window + hash map storing last seen index of each character.",
        approach:"Maintain left pointer and char→last_index map. For each right: if char already in window (last index >= left), move left to last_index+1. Update window size. O(n) time O(min(n,charset)) space." },
      { d:"hard", q:"Design an O(1) data structure supporting insert, delete, and getRandom with uniform distribution.",
        hint:"Combine a hash map with a dynamic array.",
        approach:"HashMap stores value→index in array. Array stores values. Insert: append to array, store index in map. Delete: swap deleted element with last, update index in map, pop last. getRandom: random.choice(array). All O(1) average." }
    ],
    viz: "hash_viz"
  });

  /* ── Fallback generator for unlisted topics ── */
  function generateGeneric(title){
    return {
      theory: `<strong>${title}</strong> is a fundamental concept in Data Structures and Algorithms. It provides an efficient way to organise and process data, enabling optimal solutions to a broad class of computational problems.<br><br>
Understanding ${title} deeply requires studying its <em>invariants</em> — the properties that hold true throughout its operation — and the precise conditions under which it performs better or worse than alternatives. Practitioners learn not just <em>how</em> to implement it, but <em>when</em> to choose it over competing approaches based on the problem's constraints.<br><br>
The concept is widely taught in computer science curricula precisely because it captures a universally applicable pattern: many seemingly unrelated problems share the same underlying structure, and recognising that structure is the key skill of an expert algorithm designer. Mastering ${title} unlocks solutions to dozens of leetcode-style and real-world problems.`,
      analogy: `Think of ${title} as a specialised tool in a programmer's toolkit. Just as a carpenter chooses a chisel vs. a saw based on the material and the cut needed, a developer selects ${title} when the problem's characteristics — data size, required operations, memory constraints — align with what this approach excels at.`,
      usecase: `${title} appears in database systems, operating system kernels, networking stacks, compilers, game engines, and competitive programming. Its patterns recur in FAANG-style technical interviews because they test whether a candidate can recognise structure in novel problems.`,
      complexity: [
        ["Primary operation","O(1)","O(log n)","O(n)","O(n)"],
        ["Space usage","–","–","O(n)","O(n)"]
      ],
      code: `# ${title} — Python implementation sketch

# This demonstrates the core pattern of ${title}.
# The exact implementation varies by specific variant.

class Solution:
    def solve(self, data):
        """
        Template for ${title} based solution.
        Adjust to the specific problem constraints.
        Time: O(n log n) typical | Space: O(n)
        """
        if not data:
            return None

        # Step 1: Initialise data structures
        result = []
        seen = set()

        # Step 2: Process data using ${title} pattern
        for item in data:
            # Core logic here depends on the specific algorithm
            if item not in seen:
                seen.add(item)
                result.append(item)

        return result


# Example usage
sol = Solution()
print(sol.solve([3, 1, 4, 1, 5, 9, 2, 6, 5, 3]))`,
      questions: [
        { d:"easy", q:`Describe when you would use ${title} over a simpler approach.`,
          hint:"Consider time/space trade-offs and data characteristics.",
          approach:`${title} is preferred when the data has specific structural properties that can be exploited for efficiency. The key insight is recognising the invariant or ordering property that makes the approach valid.` },
        { d:"medium", q:`Implement ${title} from scratch and analyse its complexity.`,
          hint:"Start with the core invariant and build operations around maintaining it.",
          approach:"Define the key invariant. Implement each operation ensuring the invariant is maintained. Prove correctness for each operation. Analyse the cost of maintaining the invariant to derive complexity." }
      ]
    };
  }

  /* ── Public API ── */
  function getContent(topicTitle){
    const key = topicTitle.toLowerCase();
    return CONTENT[key] || generateGeneric(topicTitle);
  }

  function copyCode(btn){
    const pre = btn.closest('.code-block-wrap').querySelector('pre');
    const text = pre.innerText;
    navigator.clipboard.writeText(text).then(()=>{
      btn.classList.add('copied');
      btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Copied!`;
      setTimeout(()=>{ btn.classList.remove('copied'); btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copy`; }, 2000);
    });
  }

  function buildTopicHTML(topicTitle, chapterColor){
    const c = getContent(topicTitle);
    const color = chapterColor || '#00e5ff';

    /* Theory tab */
    let theoryHTML = `
      <div class="theory-section">
        <h2 class="section-heading">Theory & Explanation</h2>
        <div class="theory-text">${c.theory}</div>
      </div>
      <div class="theory-section">
        <div class="highlight-box analogy">
          <div class="analogy-label">🎯 Real-World Analogy</div>
          ${c.analogy}
        </div>
        <div class="highlight-box usecase">
          <div class="usecase-label">⚡ Practical Use Cases</div>
          ${c.usecase}
        </div>
      </div>
      <div class="theory-section">
        <h2 class="section-heading">Complexity Analysis</h2>
        ${complexityTable(c.complexity)}
      </div>`;

    /* Code tab */
    let codeHTML = `<div class="theory-section">
        <h2 class="section-heading">Python Implementation</h2>
        ${codeBlock(c.code)}
      </div>`;

    /* Interview tab */
    let iqHTML = `<div class="iq-list">
      ${(c.questions||[]).map(q=>iqCard(q.d, q.q, q.hint, q.approach)).join('\n')}
    </div>`;
    if(!c.questions || !c.questions.length) iqHTML = `<p class="text-muted">Interview questions coming soon for this topic.</p>`;

    /* Viz tab placeholder */
    let vizHTML = `<div class="viz-wrap"><div class="viz-title">Visualization</div>
      <div id="vizContainer_${topicTitle.replace(/\s+/g,'_')}" style="min-height:180px;display:flex;align-items:center;justify-content:center;color:var(--text3);">
        Select this topic to load the interactive visualization.
      </div></div>`;

    return `
      <div class="topic-tabs">
        <button class="tab-btn active" data-tab="theory">📖 Theory</button>
        <button class="tab-btn" data-tab="code">💻 Code</button>
        <button class="tab-btn" data-tab="interview">🎯 Interview Q&A</button>
        <button class="tab-btn" data-tab="viz">📊 Visualize</button>
      </div>
      <div class="tab-panel active" data-panel="theory">${theoryHTML}</div>
      <div class="tab-panel" data-panel="code">${codeHTML}</div>
      <div class="tab-panel" data-panel="interview">${iqHTML}</div>
      <div class="tab-panel" data-panel="viz">${vizHTML}</div>
    `;
  }

  return { getContent, buildTopicHTML, codeBlock, copyCode };
})();
