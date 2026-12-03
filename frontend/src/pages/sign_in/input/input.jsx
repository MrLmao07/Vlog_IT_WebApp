import "./input.css"

export default function Sections(props) {

    const {text, image, setThing, type = "text"} = props;

    const handleChange = (e) => {
        setThing(e.target.value);
    }
    return(
        <div className="input-wrapper">
            <img src={image} />
            <input type={type} placeholder={text} onChange={handleChange}></input>
        </div>
    )
}