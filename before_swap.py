"""Ask nort before a swap, and only go on when it says allow. No packages needed.

    python3 before_swap.py NVDAx buy 500
"""
import json
import sys
import urllib.error
import urllib.parse
import urllib.request

args = sys.argv[1:]
symbol = args[0] if len(args) > 0 else "NVDAx"
side = args[1] if len(args) > 1 else "buy"
amount = args[2] if len(args) > 2 else "500"

query = urllib.parse.urlencode({"symbol": symbol, "side": side, "amount_usd": amount})
request = urllib.request.Request(
    f"https://nortai.xyz/v1/council/check-trade?{query}", headers={"user-agent": "nort-examples"}
)
try:
    with urllib.request.urlopen(request, timeout=60) as response:
        answer = json.load(response)
except (urllib.error.URLError, TimeoutError, ValueError) as err:
    # No answer is not a yes.
    print(f"nort couldn't check this trade: {err}", file=sys.stderr)
    sys.exit(2)

print(answer["line"])
for reason in answer["reasons"]:
    print(f"  {reason['tone']:<8} {reason['source']}: {reason['text']}")
print(f"  record   {answer['run_id']}")

if answer["action"] != "allow":
    print(f"\nStopping: nort says {answer['action']}.")
    sys.exit(1)
print("\nnort found nothing against it. Your swap would go here.")
