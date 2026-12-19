#!/usr/bin/env python3
"""The measuring command: ./probe <name>      (./probe <name> <port>: a box office on another port)

Asks the running box office (localhost:3000) for its no-show forecast of tomorrow's show and for the number of standby
tickets it would release, then plays the night itself: who of the 1,000 ticket holders came (night.csv, known only
after the show), plus every standby holder. Counts the empty seats and the people left outside, and prints one
SUMMARY line to paste in the chat.
"""
import csv
import json
import os
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    if len(sys.argv) not in (2, 3) or not sys.argv[1].replace("-", "").isalnum() or not sys.argv[-1].replace("-", "").isalnum():
        print(__doc__.strip())
        sys.exit(2)
    name = sys.argv[1]
    URL = f"http://localhost:{sys.argv[2] if len(sys.argv) == 3 else 3000}/forecast"
    try:
        with urllib.request.urlopen(URL, timeout=5) as r:
            f = json.load(r)
    except Exception as e:  # noqa: BLE001
        print(f"no answer from the box office at {URL}: {e}")
        print("is it running? In another terminal: node --env-file=office.env app/server.js")
        sys.exit(1)
    came = sum(int(r["came"]) for r in csv.DictReader(open(os.path.join(HERE, "night.csv"))))
    seats = f["seats"]
    standby = f.get("standby", 0) if f.get("model") else 0
    taken = min(seats, came + standby)
    empty, outside = seats - taken, max(0, came + standby - seats)
    model = f.get("model") or "none"
    rate = f"{100 * f['rate']:.1f}" if f.get("model") else "-"
    print(f"the next show: {f['event']}, {seats:,} seats, all sold          office {f['id']}")
    if f.get("error"):
        print(f"the box office could not read its model: {f['error']}")
    if f.get("model"):
        print(f"the forecast:  model run {model}, no-show {rate}%  ->  {standby:,} standby tickets")
    else:
        print("the forecast:  no model, so no standby tickets")
    print(f"the night:     {came:,} ticket holders came, and {standby:,} standby holders")
    width = 50
    full = round(width * taken / seats)
    print(f"seats          {'#' * full}{'.' * (width - full)}  {taken:,} of {seats:,} taken")
    print(f"               empty seats: {empty:,}      left outside: {outside:,}")
    print(f"               the right number of standby tickets was {seats - came:,}")
    print("paste this line in the chat:")
    print(f"SUMMARY {name} id {f['id']} model {model} forecast {rate} standby {standby} came {came} "
          f"empty {empty} outside {outside}")


if __name__ == "__main__":
    main()
