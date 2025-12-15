export class User {
  constructor(doc) {
    this._id = doc._id;
    this.username = doc.username;
    this.email = doc.email;
  }

  toClientObject() {
    return {
      id: this._id,
      username: this.username,
      email: this.email
    };
  }
}