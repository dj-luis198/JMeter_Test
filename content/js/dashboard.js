/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 96.89863842662632, "KoPercent": 3.1013615733736764};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7405966277561609, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fbde7cec-1f2f-4a2e-bbe2-64f8eb0e01ce"], "isController": false}, {"data": [0.5333333333333333, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5333333333333333, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b3a0740a-0057-4786-8fa5-1ffac9088e4b"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c2ff12a5-cd25-4841-851d-66d8a838ce76"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d37576b0-8c74-42e2-8a27-19b7120a3057"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.4642857142857143, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d51a6b35-3c65-4532-87fc-774fbf238af5"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/cab7eeb8-7adb-4c13-b3b1-6c440942afc1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c2ff12a5-cd25-4841-851d-66d8a838ce76"], "isController": false}, {"data": [0.7708333333333334, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.0, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f4b98672-b627-458c-8909-86098e1e32ad"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/e31e37f0-e3df-4600-8e80-756f14a98e99"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/b3a0740a-0057-4786-8fa5-1ffac9088e4b"], "isController": false}, {"data": [0.6785714285714286, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.19444444444444445, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.7105263157894737, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/3fd4fc4c-9e7b-4d4d-a70e-e3efaee69bd5"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ffd7b245-6ab2-4177-a256-67905e606d41"], "isController": false}, {"data": [0.2708333333333333, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.6944444444444444, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.36607142857142855, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.2708333333333333, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.42857142857142855, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.3958333333333333, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.27586206896551724, 500, 1500, "addBook"], "isController": true}, {"data": [0.9107142857142857, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d51a6b35-3c65-4532-87fc-774fbf238af5"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b4a6be11-6598-41f4-abf0-02bc1ae0d68c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.48214285714285715, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9069767441860465, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/81d3fd03-18c9-45a6-b01a-11c12117ab35"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d37576b0-8c74-42e2-8a27-19b7120a3057"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.7777777777777778, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/65039dbf-c941-46e4-8faa-5d193c07ba9d"], "isController": false}, {"data": [0.8823529411764706, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f4b98672-b627-458c-8909-86098e1e32ad"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e31e37f0-e3df-4600-8e80-756f14a98e99"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6e701432-418b-4ba5-bfc6-b43dece7dbee"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7e46b7d6-70b0-4855-aa16-d55aced4c5e2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=cab7eeb8-7adb-4c13-b3b1-6c440942afc1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/ffd7b245-6ab2-4177-a256-67905e606d41"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/35733882-1c2d-4110-ab81-27b875f7f960"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3fd4fc4c-9e7b-4d4d-a70e-e3efaee69bd5"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1322, 41, 3.1013615733736764, 390.1512859304087, 125, 2958, 134.0, 1006.7, 1154.0999999999995, 1777.6299999999997, 5.210981690612744, 729.5862465263407, 3.811494240130866], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 56, 0, 0.0, 1900.6964285714291, 1521, 2776, 1869.0, 2306.9, 2590.3999999999996, 2776.0, 0.23932237578741336, 287.9854282788768, 1.1767462520406506], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/fbde7cec-1f2f-4a2e-bbe2-64f8eb0e01ce", 1, 0, 0.0, 237.0, 237, 237, 237.0, 237.0, 237.0, 237.0, 4.219409282700422, 1.3474090189873418, 2.517635812236287], "isController": false}, {"data": ["deleteBook", 15, 5, 33.333333333333336, 420.26666666666677, 127, 836, 468.0, 789.8000000000001, 836.0, 836.0, 0.07730125846448781, 0.016909650289106706, 0.05130770377900086], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 5, 33.333333333333336, 420.26666666666677, 127, 836, 468.0, 789.8000000000001, 836.0, 836.0, 0.07622687149674004, 0.01667462813991188, 0.05059459341857191], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 19, 0, 0.0, 181.0, 125, 384, 128.0, 384.0, 384.0, 384.0, 0.1050391132487492, 0.03640952815324654, 0.05944082220747989], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 19, 0, 0.0, 142.3157894736842, 128, 379, 129.0, 131.0, 379.0, 379.0, 0.1050391132487492, 0.07806129412333804, 0.05272471114243857], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 19, 0, 0.0, 206.99999999999997, 127, 629, 128.0, 383.0, 629.0, 629.0, 0.10503969394750226, 1.652356016148471, 0.06137933185079941], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 19, 0, 0.0, 266.05263157894734, 126, 1247, 129.0, 381.0, 1247.0, 1247.0, 0.10504027465267603, 5.0013175384779105, 0.061277092789261564], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b3a0740a-0057-4786-8fa5-1ffac9088e4b", 1, 0, 0.0, 463.0, 463, 463, 463.0, 463.0, 463.0, 463.0, 2.1598272138228944, 0.3902031587473002, 1.4890996220302375], "isController": false}, {"data": ["goToProfile", 15, 5, 33.333333333333336, 214.46666666666667, 128, 335, 226.0, 324.8, 335.0, 335.0, 0.07722683581059861, 0.13380454306168366, 0.0499008037382937], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 19, 0, 0.0, 142.15789473684208, 127, 388, 128.0, 130.0, 388.0, 388.0, 0.09142219249664385, 0.06794168797846285, 0.045889655218041926], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 8, 0, 0.0, 836.625, 633, 1000, 882.5, 1000.0, 1000.0, 1000.0, 0.038620476576680954, 11.355702434055535, 0.022025740547638357], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 19, 0, 0.0, 127.78947368421052, 126, 131, 128.0, 130.0, 131.0, 131.0, 0.09142307229640322, 0.02446281426681102, 0.05213972091904247], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 8, 0, 0.0, 1007.625, 878, 1134, 1015.0, 1134.0, 1134.0, 1134.0, 0.03852840747643747, 34.6679287730147, 0.021935606990979534], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 8, 0, 0.0, 224.375, 126, 389, 131.0, 389.0, 389.0, 389.0, 0.03866733045583949, 0.06842304959568472, 0.021410523797325186], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 10, 0, 0.0, 179.6, 127, 382, 130.0, 381.4, 382.0, 382.0, 0.08785647765809773, 0.0652917768533324, 0.044099833511974836], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 10, 0, 0.0, 178.5, 126, 385, 129.0, 384.0, 385.0, 385.0, 0.08765932081558232, 0.03662173578604113, 0.049257005075474675], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 10, 0, 0.0, 279.0, 126, 885, 128.5, 834.7000000000002, 885.0, 885.0, 0.08785879334733217, 7.926862290676425, 0.05089632442738031], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 10, 0, 0.0, 253.20000000000002, 125, 882, 128.5, 831.7000000000002, 882.0, 882.0, 0.08766393155200225, 2.59887601142261, 0.05086905090644505], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c2ff12a5-cd25-4841-851d-66d8a838ce76", 3, 0, 0.0, 358.6666666666667, 255, 566, 255.0, 566.0, 566.0, 566.0, 0.029182027761835743, 0.024327855826191843, 0.018713735250916803], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 8, 0, 0.0, 161.0, 128, 377, 129.5, 377.0, 377.0, 377.0, 0.038714110809463666, 0.02877093586523618, 0.021738880581485945], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d37576b0-8c74-42e2-8a27-19b7120a3057", 3, 0, 0.0, 382.6666666666667, 245, 568, 335.0, 568.0, 568.0, 568.0, 0.04853662088045431, 0.031204370520474367, 0.031125372114093417], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 19, 0, 0.0, 141.21052631578945, 126, 381, 128.0, 130.0, 381.0, 381.0, 0.09142263239440686, 0.024641256387554974, 0.053746508497493094], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 14, 0, 0.0, 705.3571428571429, 127, 1269, 1063.5, 1207.0, 1269.0, 1269.0, 0.10078468072852927, 51.83234648333453, 0.054301121229573104], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 19, 0, 0.0, 154.78947368421052, 126, 385, 128.0, 381.0, 385.0, 385.0, 0.09142351220263299, 0.024641493523365924, 0.05383630650213642], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 14, 0, 0.0, 532.7142857142858, 127, 1000, 628.5, 949.0, 1000.0, 1000.0, 0.10078468072852927, 16.945380552156074, 0.05439954376934706], "isController": false}, {"data": ["deleteBooks", 14, 5, 35.714285714285715, 401.14285714285717, 129, 839, 454.0, 749.0, 839.0, 839.0, 0.08998817298297937, 0.01992971883516738, 0.05975149404471127], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 10, 0, 0.0, 485.90000000000003, 255, 1021, 386.0, 995.1000000000001, 1021.0, 1021.0, 0.08756030716155752, 10.597388062356073, 0.19468487045452557], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d51a6b35-3c65-4532-87fc-774fbf238af5", 3, 0, 0.0, 392.3333333333333, 255, 626, 296.0, 626.0, 626.0, 626.0, 0.03347579142350223, 0.027907389920439202, 0.021467223015722462], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/cab7eeb8-7adb-4c13-b3b1-6c440942afc1", 3, 0, 0.0, 330.0, 232, 457, 301.0, 457.0, 457.0, 457.0, 0.02014585599742133, 0.027772688850611765, 0.012919054790013028], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c2ff12a5-cd25-4841-851d-66d8a838ce76", 1, 0, 0.0, 659.0, 659, 659, 659.0, 659.0, 659.0, 659.0, 1.5174506828528074, 0.27414880500758726, 1.0462111153262519], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 24, 0, 0.0, 528.5, 156, 1301, 471.0, 715.5, 1158.5, 1301.0, 0.10685520674256355, 0.06563664554792233, 0.04831441476738957], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 14, 0, 0.0, 129.14285714285714, 127, 132, 129.0, 132.0, 132.0, 132.0, 0.10078395519433307, 0.07489901357703853, 0.05058882125965546], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 14, 0, 0.0, 218.57142857142856, 127, 386, 129.5, 383.5, 386.0, 386.0, 0.10078395519433307, 0.1134663111632628, 0.05264161945418289], "isController": false}, {"data": ["login", 24, 0, 0.0, 2492.1249999999995, 1509, 4196, 2351.0, 3739.0, 4084.75, 4196.0, 0.1098357954857488, 43.94829794561297, 0.22642906667032786], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 19, 0, 0.0, 146.26315789473685, 128, 380, 131.0, 168.0, 380.0, 380.0, 0.08949515313091728, 0.07245261908743206, 0.03181273021450575], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f4b98672-b627-458c-8909-86098e1e32ad", 1, 0, 0.0, 537.0, 537, 537, 537.0, 537.0, 537.0, 537.0, 1.86219739292365, 0.33643214618249534, 1.2838978119180633], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e31e37f0-e3df-4600-8e80-756f14a98e99", 3, 0, 0.0, 1047.6666666666667, 318, 2092, 733.0, 2092.0, 2092.0, 2092.0, 0.019679228574239892, 0.02712940527731313, 0.012619817803142117], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b3a0740a-0057-4786-8fa5-1ffac9088e4b", 3, 0, 0.0, 325.3333333333333, 221, 520, 235.0, 520.0, 520.0, 520.0, 0.023926497798762204, 0.028280310386492695, 0.01534348979933644], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 14, 0, 0.0, 854.0714285714286, 257, 1403, 1193.0, 1339.5, 1403.0, 1403.0, 0.10069044879171463, 68.90161160906933, 0.21173369623849253], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 18, 10, 55.55555555555556, 592.6111111111111, 127, 1503, 132.5, 1294.2000000000003, 1503.0, 1503.0, 0.08663384206650591, 46.07696469309962, 0.11871261659471245], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 19, 0, 0.0, 463.0, 256, 1376, 508.0, 761.0, 1376.0, 1376.0, 0.10496425690830544, 6.763256657634216, 0.23465359550918713], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3fd4fc4c-9e7b-4d4d-a70e-e3efaee69bd5", 3, 0, 0.0, 1196.6666666666667, 231, 2918, 441.0, 2918.0, 2918.0, 2918.0, 0.027492920572952467, 0.027573466238693535, 0.017630551278879022], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ffd7b245-6ab2-4177-a256-67905e606d41", 1, 0, 0.0, 346.0, 346, 346, 346.0, 346.0, 346.0, 346.0, 2.890173410404624, 0.5221504696531792, 1.9926390895953758], "isController": false}, {"data": ["register", 24, 8, 33.333333333333336, 884.3333333333334, 184, 2958, 699.5, 1887.0, 2695.25, 2958.0, 0.10504845359922264, 0.032827641749757074, 0.047394907776211775], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 17, 0, 0.0, 131.00000000000003, 129, 135, 131.0, 132.6, 135.0, 135.0, 0.07568910477598251, 0.05876253739932236, 0.026905111463337534], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 19, 0, 0.0, 298.6842105263158, 255, 770, 259.0, 516.0, 770.0, 770.0, 0.09136548115947606, 0.14159865097664892, 0.2054831085061263], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 18, 0, 0.0, 475.33333333333337, 255, 1249, 509.5, 812.5000000000007, 1249.0, 1249.0, 0.13951866062085802, 9.477148672150527, 0.3117975622989575], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 9, 0, 0.0, 129.0, 128, 132, 129.0, 132.0, 132.0, 132.0, 0.04263846842621413, 0.03168737741440328, 0.021402512471752014], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 9, 0, 0.0, 212.33333333333334, 126, 384, 129.0, 384.0, 384.0, 384.0, 0.0425874225145507, 0.018502608479629014, 0.02389073072919131], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 9, 0, 0.0, 330.44444444444446, 127, 1127, 131.0, 1127.0, 1127.0, 1127.0, 0.04258782556026651, 4.268047811044916, 0.024630328801673228], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 9, 0, 0.0, 189.33333333333334, 125, 678, 128.0, 678.0, 678.0, 678.0, 0.042639276458855464, 1.4032559973326764, 0.024701724936396413], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 5, 5, 100.0, 130.4, 129, 132, 130.0, 132.0, 132.0, 132.0, 0.03156426168035503, 0.009308991237760958, 0.019511892230141343], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 1244.6250000000005, 1003, 2119, 1022.5, 1681.9000000000003, 1826.5999999999997, 2119.0, 0.2359464401580841, 282.2739706836548, 0.46590205273402935], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 8, 33.333333333333336, 884.3333333333334, 184, 2958, 699.5, 1887.0, 2695.25, 2958.0, 0.11037476832796023, 0.03449211510248757, 0.04979799117921643], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 8, 0, 0.0, 259.125, 126, 426, 253.0, 426.0, 426.0, 426.0, 0.03896205096236266, 0.010501490298449311, 0.022943473369438167], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 8, 0, 0.0, 196.125, 127, 381, 128.0, 381.0, 381.0, 381.0, 0.03900935736959903, 0.010514240853524738, 0.02293323548486193], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 17, 0, 0.0, 187.58823529411765, 125, 875, 128.0, 481.39999999999964, 875.0, 875.0, 0.07395162693579259, 3.932983547122412, 0.04310163182965025], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 17, 0, 0.0, 203.23529411764707, 126, 632, 128.0, 434.3999999999998, 632.0, 632.0, 0.07395162693579259, 1.2978323609056899, 0.04317385021532974], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 17, 0, 0.0, 128.35294117647055, 125, 131, 129.0, 130.2, 131.0, 131.0, 0.0739496968062431, 0.054956757099170896, 0.03711928140469624], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 8, 0, 0.0, 227.0, 125, 427, 129.0, 427.0, 427.0, 427.0, 0.03896243047641312, 0.010425494092321479, 0.022220761131079358], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 17, 0, 0.0, 143.5294117647059, 125, 381, 128.0, 187.39999999999984, 381.0, 381.0, 0.0739513052405375, 0.02632136300955712, 0.04181001529051988], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 8, 0, 0.0, 224.75, 126, 386, 136.0, 386.0, 386.0, 386.0, 0.03900612396146195, 0.028987949545578654, 0.019579245816593205], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 8, 0, 0.0, 130.125, 129, 132, 129.0, 132.0, 132.0, 132.0, 0.03854028664338191, 0.030335420932193186, 0.013699867517764664], "isController": false}, {"data": ["deleteAccount", 14, 5, 35.714285714285715, 412.3571428571429, 127, 763, 455.0, 748.0, 763.0, 763.0, 0.08837993270499409, 0.01871045589841358, 0.06012621956416067], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 24, 0, 0.0, 1176.2083333333335, 821, 2806, 989.0, 1860.5, 2594.0, 2806.0, 0.10909140496093164, 0.0564633248332947, 0.05017778489902227], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 8, 0, 0.0, 517.25, 255, 806, 509.5, 806.0, 806.0, 806.0, 0.038934555878387914, 0.06034095720605626, 0.08756472869914782], "isController": false}, {"data": ["addBook", 58, 13, 22.413793103448278, 1182.8448275862074, 641, 4632, 1004.0, 1881.1000000000001, 2192.399999999999, 4632.0, 0.28570021181222605, 77.75149526962957, 1.0401080919659131], "isController": true}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 233.8392857142857, 127, 775, 130.0, 514.6, 518.45, 775.0, 0.23681951392794764, 0.1759957520499689, 0.11447818300227938], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 740.0535714285713, 623, 1032, 636.5, 1020.6, 1025.45, 1032.0, 0.23699791357193944, 69.68525566149927, 0.11919328661088752], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d51a6b35-3c65-4532-87fc-774fbf238af5", 1, 0, 0.0, 558.0, 558, 558, 558.0, 558.0, 558.0, 558.0, 1.7921146953405018, 0.32377072132616486, 1.2355790770609318], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b4a6be11-6598-41f4-abf0-02bc1ae0d68c", 1, 0, 0.0, 230.0, 230, 230, 230.0, 230.0, 230.0, 230.0, 4.3478260869565215, 1.3884171195652173, 2.594259510869565], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 192.42857142857136, 125, 389, 130.0, 382.0, 386.45, 389.0, 0.23750047712149422, 0.4202645161563941, 0.11550316172510168], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 999.8035714285713, 873, 1673, 889.0, 1276.0, 1354.8499999999997, 1673.0, 0.2367534339817277, 213.03115606490428, 0.11883912604160943], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 18, 0, 0.0, 131.0, 128, 137, 130.0, 136.1, 137.0, 137.0, 0.14016944928980812, 0.10471643428388987, 0.04982585892723648], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 172, 13, 7.558139534883721, 203.09883720930222, 127, 2957, 131.0, 337.9000000000001, 385.35, 1516.71000000002, 0.7248086842193979, 1.5878441063467115, 0.3469804291120251], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 9, 0, 0.0, 129.33333333333334, 128, 130, 129.0, 130.0, 130.0, 130.0, 0.041961954494591565, 0.03249592765059679, 0.014916163511749347], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/81d3fd03-18c9-45a6-b01a-11c12117ab35", 2, 0, 0.0, 230.0, 228, 232, 230.0, 232.0, 232.0, 232.0, 0.017596959245442387, 0.02472853940839023, 0.010937953671605546], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d37576b0-8c74-42e2-8a27-19b7120a3057", 1, 0, 0.0, 633.0, 633, 633, 633.0, 633.0, 633.0, 633.0, 1.5797788309636651, 0.2854092614533965, 1.0891834518167456], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 19, 0, 0.0, 144.10526315789474, 127, 385, 130.0, 138.0, 385.0, 385.0, 0.10382627132536967, 0.08425745260877168, 0.03690699488519], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 9, 0, 0.0, 460.77777777777777, 257, 1258, 264.0, 1258.0, 1258.0, 1258.0, 0.04256103962432789, 5.716165599093922, 0.09451081552863175], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/65039dbf-c941-46e4-8faa-5d193c07ba9d", 1, 0, 0.0, 1328.0, 1328, 1328, 1328.0, 1328.0, 1328.0, 1328.0, 0.7530120481927711, 0.24046380835843373, 0.4493069935993976], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 17, 0, 0.0, 348.1176470588236, 253, 1004, 259.0, 611.1999999999996, 1004.0, 1004.0, 0.07390822337673629, 5.308977811229703, 0.16510896707823403], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f4b98672-b627-458c-8909-86098e1e32ad", 3, 0, 0.0, 309.3333333333333, 226, 453, 249.0, 453.0, 453.0, 453.0, 0.017459421394774976, 0.02063644501446222, 0.011196308641831609], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e31e37f0-e3df-4600-8e80-756f14a98e99", 1, 0, 0.0, 839.0, 839, 839, 839.0, 839.0, 839.0, 839.0, 1.1918951132300357, 0.21533261323003577, 0.8217558104886771], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6e701432-418b-4ba5-bfc6-b43dece7dbee", 1, 0, 0.0, 280.0, 280, 280, 280.0, 280.0, 280.0, 280.0, 3.571428571428571, 1.1404854910714284, 2.130998883928571], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 10, 0, 0.0, 155.3, 128, 385, 130.0, 359.6000000000001, 385.0, 385.0, 0.09440463715577709, 0.07827103217310034, 0.033557898363967636], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7e46b7d6-70b0-4855-aa16-d55aced4c5e2", 1, 0, 0.0, 226.0, 226, 226, 226.0, 226.0, 226.0, 226.0, 4.424778761061947, 1.4129908738938053, 2.6401756084070795], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 14, 0, 0.0, 178.92857142857144, 128, 542, 130.0, 467.0, 542.0, 542.0, 0.09219746061851325, 0.07157908319503714, 0.03277331607923713], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=cab7eeb8-7adb-4c13-b3b1-6c440942afc1", 1, 0, 0.0, 484.0, 484, 484, 484.0, 484.0, 484.0, 484.0, 2.066115702479339, 0.37327285640495866, 1.4244899276859504], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ffd7b245-6ab2-4177-a256-67905e606d41", 3, 0, 0.0, 402.0, 220, 763, 223.0, 763.0, 763.0, 763.0, 0.11480177560079596, 0.05194481382978723, 0.07361962823358334], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 18, 0, 0.0, 156.27777777777774, 126, 380, 128.5, 376.4, 380.0, 380.0, 0.13993625126331338, 0.10399559297986473, 0.07024143862240535], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/35733882-1c2d-4110-ab81-27b875f7f960", 1, 0, 0.0, 226.0, 226, 226, 226.0, 226.0, 226.0, 226.0, 4.424778761061947, 1.4129908738938053, 2.6401756084070795], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 18, 0, 0.0, 225.6111111111111, 126, 384, 129.0, 384.0, 384.0, 384.0, 0.13966155350201345, 0.04902399366091726, 0.07899909704926172], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 18, 0, 0.0, 275.44444444444446, 126, 873, 129.5, 550.8000000000005, 873.0, 873.0, 0.139660469879892, 7.017036940679216, 0.08143829916824433], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 18, 0, 0.0, 253.27777777777783, 125, 873, 129.0, 432.9000000000007, 873.0, 873.0, 0.1399384270920795, 2.321541455787232, 0.08173703917498523], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3fd4fc4c-9e7b-4d4d-a70e-e3efaee69bd5", 1, 0, 0.0, 445.0, 445, 445, 445.0, 445.0, 445.0, 445.0, 2.247191011235955, 0.4059866573033708, 1.5493328651685394], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 8, 19.51219512195122, 0.6051437216338881], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 5, 12.195121951219512, 0.37821482602118], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 5, 12.195121951219512, 0.37821482602118], "isController": false}, {"data": ["401/Unauthorized", 23, 56.09756097560975, 1.739788199697428], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1322, 41, "401/Unauthorized", 23, "406/Not Acceptable", 8, "Test failed: code expected to contain /200/", 5, "Test failed: code expected to contain /204/", 5, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 5, "401/Unauthorized", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 18, 10, "Test failed: code expected to contain /200/", 5, "Test failed: code expected to contain /204/", 5, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 5, 5, "401/Unauthorized", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 8, "406/Not Acceptable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 172, 13, "401/Unauthorized", 13, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
