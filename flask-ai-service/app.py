from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route('/suggest-lineup', methods=['POST'])
def suggest_lineup():
    data = request.json
    # Dummy logic - replace with actual AI logic later
    suggested_lineup = ["Player1", "Player2", "Player3"]
    return jsonify({"suggested_lineup": suggested_lineup})

if __name__ == '__main__':
    app.run(port=5000, debug=True)